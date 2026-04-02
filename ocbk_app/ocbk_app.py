#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
ОЦБК - Система кодирования цифр в буквы (гибридная мнемосистема)
Интерфейс для ПК на базе tkinter
"""

import tkinter as tk
from tkinter import ttk, messagebox, scrolledtext
import json
import os

# Таблица ОЦБК
OCBK_TABLE = {
    '0': {'col1': 'Н', 'col2': 'Ф', 'anchor': 'Ноль → Начало / Форма кольца'},
    '1': {'col1': 'Р', 'col2': 'Ц', 'anchor': 'Раз → один / Цель (фокус на одном)'},
    '2': {'col1': 'Д', 'col2': 'Б', 'anchor': 'Два / Близнецы (Б-Б)'},
    '3': {'col1': 'Т', 'col2': 'Щ', 'anchor': 'Три черты / Щ три зубца + черта'},
    '4': {'col1': 'Ч', 'col2': 'К', 'anchor': 'Четыре угла / Каркас'},
    '5': {'col1': 'П', 'col2': 'Г', 'anchor': 'Пять пальцев / Горсть'},
    '6': {'col1': 'Ш', 'col2': 'Л', 'anchor': 'Шесть линий / Лесенка (6 ступеней)'},
    '7': {'col1': 'С', 'col2': 'Ж', 'anchor': 'Семь дней / Жизнь (неделя)'},
    '8': {'col1': 'В', 'col2': 'Х', 'anchor': 'Восьмёрка / Х (перекрёстье двух колец)'},
    '9': {'col1': 'З', 'col2': 'М', 'anchor': 'Зеркальная 9 / Максимум цифры'}
}

# Гласные и игнорируемые буквы для декодирования
VOWELS = set('аеёиоуыэюяАЕЁИОУЫЭЮЯ')
IGNORED = set('ьъйЬЪЙ')


class OCBKApp:
    def __init__(self, root):
        self.root = root
        self.root.title("ОЦБК - Система кодирования цифр")
        self.root.geometry("900x700")
        self.root.minsize(800, 600)
        
        # Настройка стилей
        self.style = ttk.Style()
        self.style.theme_use('clam')
        
        # Создание вкладок
        self.notebook = ttk.Notebook(root)
        self.notebook.pack(fill='both', expand=True, padx=10, pady=10)
        
        # Вкладка 1: Таблица
        self.tab_table = ttk.Frame(self.notebook)
        self.notebook.add(self.tab_table, text='📊 Таблица ОЦБК')
        self.create_table_tab()
        
        # Вкладка 2: Кодирование
        self.tab_encode = ttk.Frame(self.notebook)
        self.notebook.add(self.tab_encode, text='🔢 Кодирование')
        self.create_encode_tab()
        
        # Вкладка 3: Декодирование
        self.tab_decode = ttk.Frame(self.notebook)
        self.notebook.add(self.tab_decode, text='🔤 Декодирование')
        self.create_decode_tab()
        
        # Вкладка 4: Тренажёр
        self.tab_trainer = ttk.Frame(self.notebook)
        self.notebook.add(self.tab_trainer, text='🏋️ Тренажёр')
        self.create_trainer_tab()
        
        # Вкладка 5: Помощь
        self.tab_help = ttk.Frame(self.notebook)
        self.notebook.add(self.tab_help, text='❓ Помощь')
        self.create_help_tab()
        
    def create_table_tab(self):
        """Создание вкладки с таблицей ОЦБК"""
        # Заголовок
        title = ttk.Label(self.tab_table, text="Таблица ОЦБК (Основная Численно-Буквенная Кодировка)", 
                         font=('Arial', 14, 'bold'))
        title.pack(pady=10)
        
        # Таблица
        columns = ('digit', 'col1', 'col2', 'anchor')
        tree = ttk.Treeview(self.tab_table, columns=columns, show='headings', height=12)
        
        tree.heading('digit', text='Цифра')
        tree.heading('col1', text='Колонка 1 (Интуитивная)')
        tree.heading('col2', text='Колонка 2 (Компенсационная)')
        tree.heading('anchor', text='Якорь памяти')
        
        tree.column('digit', width=80, anchor='center')
        tree.column('col1', width=180, anchor='center')
        tree.column('col2', width=200, anchor='center')
        tree.column('anchor', width=400, anchor='w')
        
        for digit, data in OCBK_TABLE.items():
            tree.insert('', 'end', values=(digit, f"{data['col1']}", f"{data['col2']}", data['anchor']))
        
        tree.pack(fill='both', expand=True, padx=20, pady=10)
        
        # Пояснение
        info_text = """
💡 Примечание: Высокочастотные буквы (Н, Р, С, Т, Л, В, К) сочетаются с низко- и среднечастотными 
(Ф, Ц, Щ, Ж, Х, Г, Б). Это увеличивает вероятность образования слогов типа СГ-ГС или СГС.
        """
        info_label = ttk.Label(self.tab_table, text=info_text, wraplength=800, justify='center')
        info_label.pack(pady=10)
        
    def create_encode_tab(self):
        """Создание вкладки кодирования чисел в буквы"""
        # Заголовок
        title = ttk.Label(self.tab_encode, text="Кодирование чисел в буквы", 
                         font=('Arial', 14, 'bold'))
        title.pack(pady=10)
        
        # Фрейм ввода
        input_frame = ttk.LabelFrame(self.tab_encode, text="Введите число", padding=10)
        input_frame.pack(fill='x', padx=20, pady=10)
        
        self.encode_entry = ttk.Entry(input_frame, font=('Arial', 16), width=40)
        self.encode_entry.pack(side='left', padx=5)
        
        encode_btn = ttk.Button(input_frame, text="Закодировать", command=self.do_encode)
        encode_btn.pack(side='left', padx=5)
        
        clear_btn = ttk.Button(input_frame, text="Очистить", command=self.clear_encode)
        clear_btn.pack(side='left', padx=5)
        
        # Опции
        options_frame = ttk.LabelFrame(self.tab_encode, text="Настройки", padding=10)
        options_frame.pack(fill='x', padx=20, pady=10)
        
        self.use_col1 = tk.BooleanVar(value=True)
        self.use_col2 = tk.BooleanVar(value=True)
        
        chk1 = ttk.Checkbutton(options_frame, text="Использовать Колонку 1 (Интуитивную)", 
                               variable=self.use_col1)
        chk1.pack(side='left', padx=10)
        
        chk2 = ttk.Checkbutton(options_frame, text="Использовать Колонку 2 (Компенсационную)", 
                               variable=self.use_col2)
        chk2.pack(side='left', padx=10)
        
        # Результат
        result_frame = ttk.LabelFrame(self.tab_encode, text="Результат", padding=10)
        result_frame.pack(fill='both', expand=True, padx=20, pady=10)
        
        self.encode_result = scrolledtext.ScrolledText(result_frame, height=15, font=('Consolas', 12))
        self.encode_result.pack(fill='both', expand=True)
        
    def do_encode(self):
        """Выполнение кодирования"""
        number = self.encode_entry.get().strip()
        
        if not number:
            messagebox.showwarning("Предупреждение", "Введите число!")
            return
        
        if not number.isdigit():
            messagebox.showerror("Ошибка", "Введите только цифры!")
            return
        
        self.encode_result.delete(1.0, 'end')
        
        col1_enabled = self.use_col1.get()
        col2_enabled = self.use_col2.get()
        
        if not col1_enabled and not col2_enabled:
            messagebox.showwarning("Предупреждение", "Выберите хотя бы одну колонку!")
            return
        
        # Генерация вариантов
        result_lines = []
        result_lines.append(f"Число: {number}")
        result_lines.append("-" * 50)
        
        # Показываем соответствие цифр
        digits_mapping = []
        for d in number:
            data = OCBK_TABLE[d]
            options = []
            if col1_enabled:
                options.append(data['col1'])
            if col2_enabled:
                options.append(data['col2'])
            digits_mapping.append(f"{d} → {'/'.join(options)}")
        
        result_lines.append("Соответствие: " + " | ".join(digits_mapping))
        result_lines.append("")
        
        # Генерируем все комбинации
        from itertools import product
        
        combinations = []
        for d in number:
            data = OCBK_TABLE[d]
            opts = []
            if col1_enabled:
                opts.append(data['col1'])
            if col2_enabled:
                opts.append(data['col2'])
            combinations.append(opts)
        
        all_variants = list(product(*combinations))
        
        result_lines.append(f"Возможные варианты ({len(all_variants)}):")
        for i, variant in enumerate(all_variants[:20], 1):  # Показываем первые 20
            result_lines.append(f"{i}. {''.join(variant)}")
        
        if len(all_variants) > 20:
            result_lines.append(f"... и ещё {len(all_variants) - 20} вариантов")
        
        self.encode_result.insert('1.0', '\n'.join(result_lines))
        
    def clear_encode(self):
        """Очистка полей кодирования"""
        self.encode_entry.delete(0, 'end')
        self.encode_result.delete(1.0, 'end')
        
    def create_decode_tab(self):
        """Создание вкладки декодирования букв в числа"""
        # Заголовок
        title = ttk.Label(self.tab_decode, text="Декодирование букв в числа", 
                         font=('Arial', 14, 'bold'))
        title.pack(pady=10)
        
        # Фрейм ввода
        input_frame = ttk.LabelFrame(self.tab_decode, text="Введите текст", padding=10)
        input_frame.pack(fill='x', padx=20, pady=10)
        
        self.decode_entry = ttk.Entry(input_frame, font=('Arial', 16), width=40)
        self.decode_entry.pack(side='left', padx=5)
        
        decode_btn = ttk.Button(input_frame, text="Декодировать", command=self.do_decode)
        decode_btn.pack(side='left', padx=5)
        
        clear_btn = ttk.Button(input_frame, text="Очистить", command=self.clear_decode)
        clear_btn.pack(side='left', padx=5)
        
        # Результат
        result_frame = ttk.LabelFrame(self.tab_decode, text="Результат", padding=10)
        result_frame.pack(fill='both', expand=True, padx=20, pady=10)
        
        self.decode_result = scrolledtext.ScrolledText(result_frame, height=15, font=('Consolas', 12))
        self.decode_result.pack(fill='both', expand=True)
        
        # Обратная таблица для быстрого поиска
        self.reverse_map = {}
        for digit, data in OCBK_TABLE.items():
            self.reverse_map[data['col1']] = digit
            self.reverse_map[data['col2']] = digit
        
    def do_decode(self):
        """Выполнение декодирования"""
        text = self.decode_entry.get().strip()
        
        if not text:
            messagebox.showwarning("Предупреждение", "Введите текст!")
            return
        
        self.decode_result.delete(1.0, 'end')
        
        result_lines = []
        result_lines.append(f"Текст: {text}")
        result_lines.append("-" * 50)
        
        # Извлекаем согласные
        consonants = []
        detailed = []
        
        for char in text:
            if char in self.reverse_map:
                consonants.append(char)
                detailed.append(f"{char}→{self.reverse_map[char]}")
            elif char not in VOWELS and char not in IGNORED and char.isalpha():
                detailed.append(f"{char}→[нет в таблице]")
            elif char in VOWELS or char in IGNORED:
                detailed.append(f"{char}→[игнор]")
            else:
                detailed.append(f"{char}→[спецсимвол]")
        
        result_lines.append("Подробный разбор:")
        result_lines.append(" | ".join(detailed))
        result_lines.append("")
        
        if consonants:
            code = ''.join([self.reverse_map[c] for c in consonants])
            result_lines.append(f"Извлечённые согласные: {''.join(consonants)}")
            result_lines.append(f"Код: {code}")
        else:
            result_lines.append("Нет букв из таблицы ОЦБК в тексте.")
        
        self.decode_result.insert('1.0', '\n'.join(result_lines))
        
    def clear_decode(self):
        """Очистка полей декодирования"""
        self.decode_entry.delete(0, 'end')
        self.decode_result.delete(1.0, 'end')
        
    def create_trainer_tab(self):
        """Создание вкладки тренажёра"""
        # Заголовок
        title = ttk.Label(self.tab_trainer, text="Тренажёр ОЦБК", 
                         font=('Arial', 14, 'bold'))
        title.pack(pady=10)
        
        # Выбор режима
        mode_frame = ttk.LabelFrame(self.tab_trainer, text="Режим тренировки", padding=10)
        mode_frame.pack(fill='x', padx=20, pady=10)
        
        self.trainer_mode = tk.StringVar(value="encode")
        
        radio1 = ttk.Radiobutton(mode_frame, text="Кодирование (число → буквы)", 
                                variable=self.trainer_mode, value="encode")
        radio1.pack(side='left', padx=10)
        
        radio2 = ttk.Radiobutton(mode_frame, text="Декодирование (буквы → число)", 
                                variable=self.trainer_mode, value="decode")
        radio2.pack(side='left', padx=10)
        
        # Фрейм задания
        task_frame = ttk.LabelFrame(self.tab_trainer, text="Задание", padding=10)
        task_frame.pack(fill='x', padx=20, pady=10)
        
        self.task_label = ttk.Label(task_frame, text="Нажмите 'Новое задание' для начала", 
                                   font=('Arial', 14), wraplength=700)
        self.task_label.pack(pady=10)
        
        # Кнопки управления
        btn_frame = ttk.Frame(task_frame)
        btn_frame.pack(pady=10)
        
        new_task_btn = ttk.Button(btn_frame, text="🔄 Новое задание", command=self.new_task)
        new_task_btn.pack(side='left', padx=5)
        
        check_btn = ttk.Button(btn_frame, text="✓ Проверить", command=self.check_answer)
        check_btn.pack(side='left', padx=5)
        
        show_answer_btn = ttk.Button(btn_frame, text="👁 Показать ответ", command=self.show_answer)
        show_answer_btn.pack(side='left', padx=5)
        
        # Поле ответа
        answer_frame = ttk.LabelFrame(self.tab_trainer, text="Ваш ответ", padding=10)
        answer_frame.pack(fill='x', padx=20, pady=10)
        
        self.answer_entry = ttk.Entry(answer_frame, font=('Arial', 16), width=40)
        self.answer_entry.pack(padx=5, pady=5)
        
        # Результат
        self.result_label = ttk.Label(self.tab_trainer, text="", font=('Arial', 12, 'bold'))
        self.result_label.pack(pady=10)
        
        # Статистика
        self.correct_count = 0
        self.total_count = 0
        
        stats_frame = ttk.LabelFrame(self.tab_trainer, text="Статистика", padding=10)
        stats_frame.pack(fill='x', padx=20, pady=10)
        
        self.stats_label = ttk.Label(stats_frame, text="Правильно: 0 / Всего: 0 (0%)")
        self.stats_label.pack()
        
        # Текущее задание
        self.current_task = None
        self.current_answer = None
        
    def new_task(self):
        """Создание нового задания"""
        import random
        
        mode = self.trainer_mode.get()
        
        if mode == "encode":
            # Генерируем случайное число от 2 до 6 цифр
            num_digits = random.randint(2, 6)
            number = ''.join(random.choice('0123456789') for _ in range(num_digits))
            
            self.current_task = number
            self.task_label.config(text=f"Закодируйте число: {number}")
            
            # Вычисляем правильный ответ (используем обе колонки, берём первый вариант)
            answer = []
            for d in number:
                answer.append(OCBK_TABLE[d]['col1'])
            self.current_answer = ''.join(answer)
            
        else:
            # Генерируем случайную последовательность букв
            num_letters = random.randint(2, 6)
            letters = []
            for _ in range(num_letters):
                digit = random.choice('0123456789')
                # Случайно выбираем колонку
                if random.random() < 0.5:
                    letters.append(OCBK_TABLE[digit]['col1'])
                else:
                    letters.append(OCBK_TABLE[digit]['col2'])
            
            self.current_task = ''.join(letters)
            self.task_label.config(text=f"Декодируйте: {''.join(letters)}")
            
            # Вычисляем правильный ответ
            answer = []
            for letter in letters:
                answer.append(self.reverse_map.get(letter, '?'))
            self.current_answer = ''.join(answer)
        
        self.answer_entry.delete(0, 'end')
        self.result_label.config(text="")
        
    def check_answer(self):
        """Проверка ответа"""
        if self.current_task is None:
            messagebox.showwarning("Предупреждение", "Сначала создайте задание!")
            return
        
        user_answer = self.answer_entry.get().strip().upper()
        
        if not user_answer:
            messagebox.showwarning("Предупреждение", "Введите ответ!")
            return
        
        self.total_count += 1
        
        # Для кодирования допускаются варианты из любой колонки
        if self.trainer_mode.get() == "encode":
            # Проверяем посимвольно
            is_correct = True
            expected_chars = []
            for d in self.current_task:
                data = OCBK_TABLE[d]
                expected_chars.append([data['col1'], data['col2']])
            
            if len(user_answer) != len(expected_chars):
                is_correct = False
            else:
                for i, char in enumerate(user_answer):
                    if char not in expected_chars[i]:
                        is_correct = False
                        break
            
            if is_correct:
                self.correct_count += 1
                self.result_label.config(text="✅ Правильно!", foreground='green')
            else:
                self.result_label.config(text=f"❌ Ошибка. Правильный ответ: {self.current_answer}", 
                                        foreground='red')
        else:
            # Для декодирования проверяем точное совпадение
            if user_answer == self.current_answer:
                self.correct_count += 1
                self.result_label.config(text="✅ Правильно!", foreground='green')
            else:
                self.result_label.config(text=f"❌ Ошибка. Правильный ответ: {self.current_answer}", 
                                        foreground='red')
        
        # Обновляем статистику
        percentage = (self.correct_count / self.total_count * 100) if self.total_count > 0 else 0
        self.stats_label.config(text=f"Правильно: {self.correct_count} / Всего: {self.total_count} ({percentage:.1f}%)")
        
    def show_answer(self):
        """Показать правильный ответ"""
        if self.current_task is None:
            messagebox.showwarning("Предупреждение", "Сначала создайте задание!")
            return
        
        self.result_label.config(text=f"Правильный ответ: {self.current_answer}", 
                                foreground='blue')
        
    def create_help_tab(self):
        """Создание вкладки помощи"""
        help_text = """
📖 СПРАВКА ПО СИСТЕМЕ ОЦБК

🎯 Назначение:
Система для запоминания чисел путём преобразования их в слова.

📊 Таблица соответствий:
• Каждая цифра имеет две буквы (две колонки)
• Колонка 1 - интуитивная (основана на лингвистической ассоциации)
• Колонка 2 - компенсационная (оптимизирована по частотности)

🔢 Правила кодирования:
1. Игнорируются все гласные, Ь, Ъ, Й
2. Порядок сохраняется строго слева направо
3. Можно использовать любую из двух колонок для каждой цифры
4. Гибкость группировки: 412 = ЧРД → очередь, чердак, чреда

🔤 Правила декодирования:
1. Из текста извлекаются только согласные из таблицы ОЦБК
2. Остальные буквы игнорируются
3. Пример: "школа жизни" → ШКЛЖЗН → 646790

💡 Советы по запоминанию:
• Создавайте яркие, абсурдные образы
• Используйте действие и цвет в образах
• Практикуйтесь ежедневно по 10-15 минут
• Начинайте с коротких чисел (2-3 цифры)

🏋️ Режимы тренажёра:
• Кодирование: число → буквы
• Декодирование: буквы → число

📱 Интеграция:
Используйте систему для запоминания:
• Номеров телефонов
• Дат и годов
• Паролей и кодов
• Адресов и номеров карт
        """
        
        help_widget = scrolledtext.ScrolledText(self.tab_help, wrap='word', font=('Arial', 11))
        help_widget.pack(fill='both', expand=True, padx=20, pady=20)
        help_widget.insert('1.0', help_text)
        help_widget.config(state='disabled')


def main():
    root = tk.Tk()
    app = OCBKApp(root)
    root.mainloop()


if __name__ == "__main__":
    main()
