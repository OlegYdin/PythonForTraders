#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
ОЦБК - Веб-приложение для системы кодирования цифр
Запустите этот файл и откройте браузер по адресу http://localhost:5000
"""

from flask import Flask, render_template, send_from_directory
import os

app = Flask(__name__)

@app.route('/')
def index():
    return render_template('index.html')

if __name__ == '__main__':
    print("=" * 60)
    print("📊 ОЦБК - Система кодирования цифр")
    print("=" * 60)
    print()
    print("Откройте браузер и перейдите по адресу:")
    print("👉 http://localhost:5000")
    print("👉 http://127.0.0.1:5000")
    print()
    print("Нажмите Ctrl+C для остановки сервера")
    print("=" * 60)
    
    app.run(host='0.0.0.0', port=5000, debug=False)
