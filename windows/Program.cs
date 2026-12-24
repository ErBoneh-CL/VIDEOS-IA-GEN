using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Runtime.CompilerServices;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

static class Program
{
    public static readonly string Data = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "YouTubeSpotify");

    [STAThread]
    static void Main()
    {
        // Las DLL van dentro del .exe
        AppDomain.CurrentDomain.AssemblyResolve += (_, e) =>
        {
            var bytes = Resource(new AssemblyName(e.Name).Name + ".dll");
            return bytes == null ? null : Assembly.Load(bytes);
        };
        Run();
    }

    [MethodImpl(MethodImplOptions.NoInlining)]
    static void Run()
    {
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        Application.Run(new MainForm());
    }

    public static byte[] Resource(string name)
    {
        using var s = Assembly.GetExecutingAssembly().GetManifestResourceStream(name);
        if (s == null) return null;
        using var m = new MemoryStream();
        s.CopyTo(m);
        return m.ToArray();
    }
}

class MainForm : Form
{
    static readonly Color Dark = Color.FromArgb(21, 23, 28), Panel = Color.FromArgb(32, 35, 42), Light = Color.FromArgb(238, 240, 243);
    readonly WebView2 youtube = new() { Dock = DockStyle.Fill }, spotify = new() { Dock = DockStyle.Fill };
    readonly SplitContainer split = new() { Dock = DockStyle.Fill, SplitterWidth = 8, BackColor = Panel };
    readonly TableLayoutPanel bar = new() { Dock = DockStyle.Top, AutoSize = true, BackColor = Dark, ColumnCount = 5, Padding = new Padding(4) };
    readonly Button[] buttons = new Button[3];
    int view = 1; // 0 YouTube, 1 ambos, 2 Spotify

    public MainForm()
    {
        Text = "YouTube + Spotify";
        AutoScaleMode = AutoScaleMode.Dpi;
        BackColor = Dark;
        ClientSize = new Size(1440, 860);
        MinimumSize = new Size(700, 450);
        StartPosition = FormStartPosition.CenterScreen;
        WindowState = FormWindowState.Maximized;
        try { Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); } catch { }

        bar.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 50));
        string[] names = { "YouTube", "Ambos", "Spotify" };
        for (int i = 0; i < 3; i++)
        {
            int target = i;
            bar.ColumnStyles.Add(new ColumnStyle(SizeType.AutoSize));
            var b = buttons[i] = new Button
            {
                Text = names[i], AutoSize = true, FlatStyle = FlatStyle.Flat,
                Font = new Font("Segoe UI", 10, FontStyle.Bold), Padding = new Padding(10, 2, 10, 2), Margin = new Padding(2)
            };
            b.FlatAppearance.BorderSize = 0;
            b.Click += (_, _) => SetView(target);
            bar.Controls.Add(b, i + 1, 0);
        }
        bar.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 50));

        split.Panel1.Controls.Add(youtube);
        split.Panel2.Controls.Add(spotify);
        Controls.Add(split);
        Controls.Add(bar);
        SetView(1);

        Shown += async (_, _) =>
        {
            split.Panel1MinSize = split.Panel2MinSize = 200;
            split.SplitterDistance = split.Width / 2;
            await Start();
        };
        spotify.SizeChanged += (_, _) => FitSpotify();
    }

    async Task Start()
    {
        try
        {
            Directory.CreateDirectory(Program.Data);
            File.WriteAllBytes(Path.Combine(Program.Data, "WebView2Loader.dll"), Program.Resource("WebView2Loader.dll"));
        }
        catch (IOException) { } // ya está en uso por otra ventana de la app
        try
        {
            CoreWebView2Environment.SetLoaderDllFolderPath(Program.Data);
            // La sesión de YouTube y Spotify se guarda aquí
            var debug = Array.Find(Environment.GetCommandLineArgs(), a => a.StartsWith("--remote-debugging-port=")); // solo para las pruebas
            var env = await CoreWebView2Environment.CreateAsync(null, Path.Combine(Program.Data, "Perfil"), new CoreWebView2EnvironmentOptions(debug));
            var hook = System.Text.Encoding.UTF8.GetString(Program.Resource("hook.js"));
            await Task.WhenAll(
                Open(youtube, spotify, env, hook, "https://www.youtube.com/"),
                Open(spotify, youtube, env, hook, "https://open.spotify.com/"));
            FitSpotify();
        }
        catch (WebView2RuntimeNotFoundException)
        {
            if (MessageBox.Show("Falta el componente WebView2 de Microsoft. ¿Descargarlo ahora?\n\nInstálalo y vuelve a abrir la app.",
                Text, MessageBoxButtons.YesNo, MessageBoxIcon.Information) == DialogResult.Yes)
                Process.Start(new ProcessStartInfo("https://go.microsoft.com/fwlink/p/?LinkId=2124703") { UseShellExecute = true });
            Close();
        }
        catch (Exception e)
        {
            MessageBox.Show("No se pudo iniciar:\n\n" + e.Message, Text, MessageBoxButtons.OK, MessageBoxIcon.Error);
            Close();
        }
    }

    async Task Open(WebView2 web, WebView2 other, CoreWebView2Environment env, string hook, string url)
    {
        await web.EnsureCoreWebView2Async(env);
        var core = web.CoreWebView2;
        await core.AddScriptToExecuteOnDocumentCreatedAsync(hook);
        // Al sonar una, se pausa la otra
        core.WebMessageReceived += (_, e) =>
        {
            if (e.Source.StartsWith(url) && e.TryGetWebMessageAsString() == "playing")
                other.CoreWebView2?.PostWebMessageAsString("pause");
        };
        core.ContainsFullScreenElementChanged += (_, _) => FullScreen(web, core.ContainsFullScreenElement);
        core.Navigate(url);
    }

    void SetView(int v)
    {
        view = v;
        split.Panel1Collapsed = false; // nunca las dos ocultas a la vez
        split.Panel2Collapsed = v == 0;
        split.Panel1Collapsed = v == 2;
        for (int i = 0; i < 3; i++)
        {
            buttons[i].BackColor = i == v ? Light : Panel;
            buttons[i].ForeColor = i == v ? Dark : Light;
        }
    }

    FormWindowState before;
    void FullScreen(WebView2 web, bool on)
    {
        if (on)
        {
            before = WindowState;
            int v = view;
            SetView(web == youtube ? 0 : 2);
            view = v;
            bar.Visible = false;
            WindowState = FormWindowState.Normal; // si no, no tapa la barra de tareas
            FormBorderStyle = FormBorderStyle.None;
            WindowState = FormWindowState.Maximized;
        }
        else
        {
            FormBorderStyle = FormBorderStyle.Sizable;
            WindowState = before;
            bar.Visible = true;
            SetView(view);
        }
    }

    // Spotify no baja de 800 px de ancho: en menos espacio se reduce entero para que no se corte.
    void FitSpotify()
    {
        if (spotify.CoreWebView2 == null || spotify.Width < 50) return;
        using var g = CreateGraphics();
        spotify.ZoomFactor = Math.Min(1, spotify.Width * 96.0 / g.DpiX / 800);
    }
}
