package main

import (
    "fmt"
    "log"
    "mime"
    "net"
    "net/http"
    "os"
    "os/exec"
    "path/filepath"
    "runtime"
    "strings"
    "time"
)

func executableDir() string {
    exe, err := os.Executable()
    if err != nil {
        cwd, _ := os.Getwd()
        return cwd
    }
    dir, err := filepath.EvalSymlinks(filepath.Dir(exe))
    if err != nil {
        return filepath.Dir(exe)
    }
    return dir
}

func openBrowser(url string) error {
    var cmd *exec.Cmd
    switch runtime.GOOS {
    case "windows":
        cmd = exec.Command("rundll32", "url.dll,FileProtocolHandler", url)
    case "darwin":
        cmd = exec.Command("open", url)
    default:
        cmd = exec.Command("xdg-open", url)
    }
    return cmd.Start()
}

func main() {
    root := executableDir()
    indexPath := filepath.Join(root, "index.html")
    if _, err := os.Stat(indexPath); err != nil {
        fmt.Println("ERROR: index.html was not found next to LuoyangServer.exe")
        fmt.Println("Please fully extract the ZIP before launching.")
        fmt.Printf("Expected path: %s\n", indexPath)
        fmt.Println("Press Enter to close.")
        fmt.Scanln()
        os.Exit(1)
    }

    // Register MIME types needed by the local Three.js model loader.
    _ = mime.AddExtensionType(".js", "text/javascript; charset=utf-8")
    _ = mime.AddExtensionType(".mjs", "text/javascript; charset=utf-8")
    _ = mime.AddExtensionType(".json", "application/json; charset=utf-8")
    _ = mime.AddExtensionType(".bin", "application/octet-stream")
    _ = mime.AddExtensionType(".md", "text/markdown; charset=utf-8")

    listener, err := net.Listen("tcp", "127.0.0.1:0")
    if err != nil {
        fmt.Printf("ERROR: could not start local server: %v\n", err)
        fmt.Println("Press Enter to close.")
        fmt.Scanln()
        os.Exit(1)
    }

    port := listener.Addr().(*net.TCPAddr).Port
    url := fmt.Sprintf("http://127.0.0.1:%d/", port)

    fs := http.FileServer(http.Dir(root))
    handler := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        if strings.Contains(r.URL.Path, "..") {
            http.Error(w, "Forbidden", http.StatusForbidden)
            return
        }
        w.Header().Set("Cache-Control", "no-cache")
        w.Header().Set("Access-Control-Allow-Origin", "*")
        fs.ServeHTTP(w, r)
    })

    server := &http.Server{
        Handler:           handler,
        ReadHeaderTimeout: 10 * time.Second,
    }

    fmt.Println("============================================================")
    fmt.Println("Luoyang Heritage Website - Local Server")
    fmt.Println("============================================================")
    fmt.Printf("Website: %s\n", url)
    fmt.Printf("Folder : %s\n", root)
    fmt.Println()
    fmt.Println("Keep this window open while using the website.")
    fmt.Println("Closing this window will stop the website.")
    fmt.Println("============================================================")

    go func() {
        time.Sleep(700 * time.Millisecond)
        if err := openBrowser(url); err != nil {
            fmt.Printf("Browser did not open automatically. Copy this address:\n%s\n", url)
        }
    }()

    if err := server.Serve(listener); err != nil && err != http.ErrServerClosed {
        log.Printf("Server error: %v", err)
    }
}
