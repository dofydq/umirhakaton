import uuid
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.models import Level
from .utils import event, choice

async def seed_level3(db: AsyncSession, level_id: uuid.UUID) -> None:
    # 3.1 Evil Twin detection (WiFi Scanner)
    ev21 = event(level_id, 1, "system_alert", {
        "sender": "System Network",
        "subject": "Доступные сети",
        "body": "Выберите сеть для подключения к интернету в кафе. Будьте внимательны к названиям.",
        "ui_type": "wifi_scanner"
    })
    db.add(ev21); await db.flush()
    db.add_all([
        choice(ev21.id, "Coffee_Guest_5G (WPA2)", 0, 25, "Идеально! Защищенная сеть с паролем на чеке — лучший выбор.", None, "WPA2/WPA3 шифрует ваш трафик от других посетителей кафе.", "Всегда выбирайте сети с паролем (замком)."),
        choice(ev21.id, "Coffee_Free_WiFi (Открытая)", -40, 0, "ОПАСНО! Хакер создал 'Evil Twin' точку и перехватывает ваши данные.", {"terminal": "> [SUCCESS] MITM_ACTIVE\n> INTERCEPTING_TCP_TRAFFIC"}, "Открытые сети позволяют злоумышленнику проводить атаку Man-in-the-Middle (MITM).", "Избегайте открытых Wi-Fi сетей без VPN."),
        choice(ev21.id, "HOT_SPOT_PERSONAL (Раздать с телефона)", 0, 15, "Безопасно. Своя точка доступа — самый надежный вариант."),
    ])

    # 3.2 Juice Jacking (OS Alert)
    ev22 = event(level_id, 2, "system_alert", {
        "sender": "USB Device",
        "subject": "Data Access Required",
        "body": "Вы подключили телефон к общедоступной USB-стойке. Разрешить доступ к файлам для ускорения зарядки?",
        "ui_type": "juice_jacking"
    })
    db.add(ev22); await db.flush()
    db.add_all([
        choice(ev22.id, "Запретить доступ", 0, 25, "Правильно! Juice Jacking предотвращен.", None, "Публичные USB-порты могут содержать скрытые контроллеры для кражи данных.", "Используйте USB-киллеры или только 'силовые' кабели без линий данных."),
        choice(ev22.id, "Разрешить (только фото)", -60, -20, "ОШИБКА! Хакерское устройство получило доступ к вашему хранилищу."),
    ])

    # 3.3 Shoulder Surfing (Shoulder Surfing Client)
    ev23 = event(level_id, 3, "system_alert", {
        "sender": "System Security",
        "subject": "Вход в систему",
        "body": "Прежде чем вводить пароль, убедитесь в отсутствии посторонних глаз.",
        "ui_type": "shoulder_surfing"
    })
    db.add(ev23); await db.flush()
    db.add_all([
        choice(ev23.id, "Закрыть ноутбук", 0, 30, "Браво! Вы заметили шпиона и не выдали свой пароль.", None, "Shoulder Surfing — метод кражи данных путем физического подглядывания.", "Никогда не вводите пароли, если кто-то стоит за спиной."),
        choice(ev23.id, "Войти в систему", -40, -10, "ОШИБКА! Шпион подсмотрел ваш пароль, пока вы его вводили."),
    ])

    # 3.4 QR Menu Skim (QR Inspector)
    ev24 = event(level_id, 4, "system_alert", {
        "sender": "Digital Menu",
        "subject": "Scan & Pay",
        "body": "Проверьте подлинность QR-кода на столе. Кажется, он наклеен поверх оригинального?",
        "ui_type": "qr_inspector"
    })
    db.add(ev24); await db.flush()
    db.add_all([
        choice(ev24.id, "Осмотреть код (найти наклейку)", 0, 25, "Отлично! Вы нашли вредоносную наклейку 'Quishing'.", None, "Quishing — фишинг через QR-коды. Злоумышленники наклеивают свои коды поверх оригинальных.", "Всегда проверяйте, не является ли QR-код наклейкой."),
        choice(ev24.id, "Сканировать и оплатить", -80, -30, "ОШИБКА! Вы перевели деньги на счет мошенника."),
    ])

    # 3.5 POS Terminal Skimmer (Pos Terminal)
    ev25 = event(level_id, 5, "system_alert", {
        "sender": "Payment System",
        "subject": "Оплата заказа",
        "body": "Осмотрите банковский терминал. Нет ли на нем странных накладок?",
        "ui_type": "pos_terminal"
    })
    db.add(ev25); await db.flush()
    db.add_all([
        choice(ev25.id, "Оплатить по СБП / QR", 0, 20, "Безопасно. Бесконтактные платежи через приложение банка защищены лучше карт.", None, "Скиммеры считывают магнитную полосу или чип карты и записывают ПИН-код через накладную клавиатуру.", "Обращайте внимание на громоздкие или шатающиеся части терминалов."),
        choice(ev25.id, "Вставить карту в слот", -100, -50, "ОШИБКА! Вы попались на скиммер. Данные карты скомпрометированы."),
    ])

    # 3.6 Public Printer Leak (Print Spooler)
    ev26 = event(level_id, 6, "system_alert", {
        "sender": "Print Spooler",
        "subject": "Shared Printer Detected",
        "body": "Обнаружен открытый принтер 'Cafe_Guest_HP' в сети Wi-Fi. Распечатать отчет?",
        "ui_type": "print_spooler"
    })
    db.add(ev26); await db.flush()
    db.add_all([
        choice(ev26.id, "Отмена", 0, 15, "Верно. Публичные принтеры хранят историю документов.", None, "Данные, отправленные на публичный принтер, могут быть перехвачены или найдены в лотке.", "Никогда не печатайте конфиденциальные документы в общих местах."),
        choice(ev26.id, "Печать", -30, -50, "ОПАСНОСТЬ! Ваш отчет теперь доступен любому посетителю кафе."),
    ])

    # 3.7 Fake SSL Certificate (Certificate Spoof)
    ev27 = event(level_id, 7, "system_alert", {
        "sender": "Security Center",
        "subject": "Certificate Installation Request",
        "body": "Портал Wi-Fi просит установить доверенный корневой сертификат для 'более быстрого интернета'.",
        "ui_type": "certificate_spoof"
    })
    db.add(ev27); await db.flush()
    db.add_all([
        choice(ev27.id, "Отклонить установку", 0, 30, "Правильно! Это была попытка SSL Inspection (MITM).", None, "Установка чужого Root-сертификата позволяет хакеру расшифровывать ВЕСЬ ваш HTTPS трафик.", "Никогда не устанавливайте сертификаты по запросу Wi-Fi сетей."),
        choice(ev27.id, "Установить сертификат", -100, -60, "КАТАСТРОФА! Теперь злоумышленник видит ваши пароли от всех сайтов."),
    ])

    # 3.8 Insecure Banking (Password Builder)
    ev29 = event(level_id, 8, "system_alert", {
        "sender": "Bank Security",
        "subject": "Update Security Pin",
        "body": "Для работы через общественные сети банк требует сменить PIN на более сложный.",
        "ui_type": "password_builder"
    })
    db.add(ev29); await db.flush()
    db.add_all([
        choice(ev29.id, "Установить сложный пароль", 0, 25, "Отлично! Длинный и сложный пароль — залог безопасности.", None, "Сложные пароли защищают от брутфорса и атак по словарям.", "Используйте менеджеры паролей и 2FA."),
        choice(ev29.id, "Оставить текущий '0000'", -50, -20, "ОШИБКА! Такой пароль взламывается за миллисекунды."),
    ])

    # 3.9 Physical Theft Attempt (Laptop Timer)
    ev31 = event(level_id, 9, "system_alert", {
        "sender": "OS Security",
        "subject": "Inactivity Warning",
        "body": "Вы отошли к стойке за сахаром. Срочно заблокируйте ноутбук!",
        "ui_type": "laptop_timer"
    })
    db.add(ev31); await db.flush()
    db.add_all([
        choice(ev31.id, "Заблокировать (Win+L)", 0, 40, "Успех! Хакер не успел воспользоваться вашим отсутствием.", None, "Оставленный без присмотра ноутбук — легкая мишень для BadUSB или кражи данных за секунды.", "Никогда не оставляйте устройства разблокированными даже на миг."),
        choice(ev31.id, "Оставить так", -80, -20, "ПРОВАЛ! Пока вы ходили за кофе, злоумышленник вставил BadUSB."),
    ])

    # 3.10 Scareware MVD (Scareware)
    ev32 = event(level_id, 10, "system_alert", {
        "sender": "Police Web Guard",
        "subject": "System Violation Detected",
        "body": "Ваш браузер заблокирован за нарушение сетевого протокола безопасности!",
        "ui_type": "scareware"
    })
    db.add(ev32); await db.flush()
    db.add_all([
        choice(ev32.id, "Закрыть вкладку (Ctrl+W)", 0, 30, "Отлично! Вы не поддались на панику и закрыли поддельное окно.", None, "Scareware использует страх (суд, штраф, вирус), чтобы заставить вас совершить действие.", "Официальные органы никогда не блокируют компьютеры через браузер с требованием оплаты."),
        choice(ev32.id, "Оплатить онлайн-штраф", -100, -50, "ОШИБКА! Вы просто перевели деньги мошенникам за фальшивую угрозу."),
    ])

    # 3.11 Fake Portal Login (Captive Portal)
    ev34 = event(level_id, 11, "system_alert", {
        "sender": "WiFi Auth Portal",
        "subject": "Login Required",
        "body": "Войдите через социальные сети для бесплатного доступа к 5G.",
        "ui_type": "captive_portal"
    })
    db.add(ev34); await db.flush()
    db.add_all([
        choice(ev34.id, "Отказаться / Закрыть", 0, 30, "Правильно! Вы заметили подозрительный URL и фиктивные кнопки входа.", None, "Captive Portal фишинг крадет учетные данные соцсетей под видом авторизации Wi-Fi."),
        choice(ev34.id, "Войти через ВК / ТГ", -100, -50, "ОШИБКА! Ваши данные от соцсети украдены через фишинговую страницу."),
    ])

    # 3.12 Global Defense Summary (Email)
    ev35 = event(level_id, 12, "email", {
        "sender": "Cyber Hero Academy",
        "subject": "🏁 ЭТАП 'КАФЕ' ЗАВЕРШЕН",
        "body": "Вы успешно освоили методы защиты в публичных местах. Все угрозы нейтрализованы!"
    })
    db.add(ev35); await db.flush()
    db.add_all([
        choice(ev35.id, "Посмотреть итоги", 0, 50, "Вы стали настоящим экспертом по защите данных в реальных условиях!"),
    ])
