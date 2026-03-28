#!/usr/bin/env python3
"""
蒙马商管公司租赁系统 - 文件下载服务器
启动后在浏览器访问 http://localhost:8080 即可下载项目文件
"""

import http.server
import socketserver
import os
from pathlib import Path

PORT = 8081
DIRECTORY = "dist/packages"

class DownloadHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)
    
    def do_GET(self):
        # 如果访问根路径，重定向到下载页面
        if self.path == '/':
            self.send_response(302)
            self.send_header('Location', '/download-project.html')
            self.end_headers()
            return
        
        # 处理文件下载
        file_path = os.path.join(DIRECTORY, self.path.lstrip('/'))
        
        if os.path.exists(file_path) and os.path.isfile(file_path):
            # 设置下载头
            filename = os.path.basename(file_path)
            self.send_response(200)
            self.send_header('Content-Type', 'application/octet-stream')
            self.send_header('Content-Disposition', f'attachment; filename="{filename}"')
            self.send_header('Content-Length', os.path.getsize(file_path))
            self.end_headers()
            
            with open(file_path, 'rb') as f:
                self.wfile.write(f.read())
        else:
            super().do_GET()
    
    def log_message(self, format, *args):
        print(f"[{self.log_date_time_string()}] {args[0]}")

def main():
    packages_dir = Path(DIRECTORY)
    
    if not packages_dir.exists():
        print(f"❌ 错误：目录 {DIRECTORY} 不存在")
        print("请先运行：bash scripts/package-project.sh")
        return
    
    print("=" * 60)
    print("🚀 蒙马商管公司租赁系统 - 文件下载服务器")
    print("=" * 60)
    print()
    print(f"📂 下载目录：{os.path.abspath(DIRECTORY)}")
    print(f"🌐 访问地址：http://localhost:{PORT}")
    print(f"📄 下载页面：http://localhost:{PORT}/download-project.html")
    print()
    print("可用下载文件:")
    print("-" * 60)
    
    for file in sorted(packages_dir.glob("*")):
        if file.is_file():
            size = file.stat().st_size
            size_str = f"{size / 1024 / 1024:.2f} MB" if size > 1024*1024 else f"{size / 1024:.2f} KB"
            print(f"  📦 {file.name:<40} {size_str:>10}")
    
    print()
    print("💡 提示:")
    print("  - 在浏览器中打开上述地址即可下载文件")
    print("  - 按 Ctrl+C 停止服务器")
    print("=" * 60)
    print()
    
    with socketserver.TCPServer(("", PORT), DownloadHandler) as httpd:
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n\n👋 服务器已停止")

if __name__ == "__main__":
    main()