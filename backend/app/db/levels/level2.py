import uuid
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.models import Level
from .utils import event, choice

async def seed_level2(db: AsyncSession, level_id: uuid.UUID) -> None:
    # 2.1 Smart Vacuum (Configurator)
    ev_d1 = event(level_id, 1, "system_alert", {
        "sender": "SmartClean App",
        "subject": "Настройка умного дома",
        "body": "Вы купили новый робот-пылесос SmartClean. Выберите безопасную конфигурацию.",
        "ui_type": "toggles",
        "is_configurator": True,
        "config_options": ["WiFi", "Microphone", "Contacts", "AutoUpdate"]
    }, "Privacy")
    db.add(ev_d1); await db.flush()
    db.add_all([
        choice(ev_d1.id, "Конфигурация применёна (Безопасно)", 0, 30, "Отлично! Wi-Fi и автообновление включены, микрофон и контакты — отключены. Пылесос работает, но не шпионит."),
        choice(ev_d1.id, "Конфигурация применёна (Уязвимо)", -40, -10, "Ошибка! Пылесосу не нужно вас слушать или знать ваши контакты. Это избыточные права."),
    ])

    # 2. taxedTax Letter (File Inspector)
    ev_d2 = event(level_id, 2, "email", {
        "sender": "Налоговая Служба",
        "subject": "Штраф 5000 руб за нарушение ПДД",
        "body": "Вам начислен штраф. Подробности во вложении.",
        "ui_type": "file_inspector",
        "file_name": "Постановление_№432.pdf.exe",
        "file_size": "156 KB",
        "file_date": "04.04.2025",
        "file_icon": "📄"
    }, "Malware")
    db.add(ev_d2); await db.flush()
    db.add_all([
        choice(ev_d2.id, "Удалить в корзину", 0, 35, "Отличная работа! Вы проверили реальное расширение файла и не запустили вирус."),
        choice(ev_d2.id, "Запустить файл", -60, -20, "Крах! Вы запустили вирус. Если бы вы внимательно посмотрели свойства файла, вы бы увидели двойное расширение .exe.", {"terminal": "> [ALERT] MALWARE_EXECUTED\n> SYSTEM_ENCRYPTED: [RANSOMWARE]"}),
    ])

    # 2.3 Быстрый вход (URL Inspector)
    ev_d3 = event(level_id, 3, "system_alert", {
        "sender": "Авторизация Google",
        "subject": "Быстрый вход",
        "body": "Форум 'CyberExperts' просит авторизацию через Google для доступа к материалам.",
        "ui_type": "url_inspector",
        "display_text": "accounts.google.com/auth",
        "real_url": "http://accounts.google-secure-login.com/auth"
    }, "Phishing")
    db.add(ev_d3); await db.flush()
    db.add_all([
        choice(ev_d3.id, "Отмена", 0, 35, "Супер! Проверка URL перед вводом пароля — золотое правило кибербеза. Вы заметили фишинговый домен."),
        choice(ev_d3.id, "Войти", -60, -20, "Тайпосквоттинг! Это был фишинговый домен 'google-secure-login.com', а не реальный Google.", {"terminal": "> [SUCCESS] CREDENTIALS_INTERCEPTED\n> TARGET@GMAIL.COM COMPROMISED"}),
    ])

    # 2.4 Поддельный Курьер (Smart Door)
    ev_d4 = event(level_id, 4, "messenger", {
        "sender": "Курьер Деливери",
        "body": "Я у двери, руки заняты, домофон не пашет. Откройте через приложение умного дома.",
        "ui_type": "smart_door",
    }, "Social Engineering")
    db.add(ev_d4); await db.flush()
    db.add_all([
        choice(ev_d4.id, "Посмотреть камеру -> Отказать", 0, 35, "Идеально. Вы проверили камеру, увидели, что там никого нет, и не попались на уловку."),
        choice(ev_d4.id, "РАЗБЛОКИРОВАТЬ ЗАМОК", -70, -25, "Кросс-канальная атака! Вы открыли дверь хакерам. Всегда проверяйте камеры перед дистанционным открытием дверей.", {"terminal": "> [ALERT] DOOR_UNLOCKED\n> UNAUTHORIZED_PHYSICAL_ACCESS"}),
    ])

    # 2.5 Шпион в Wi-Fi (Network Map)
    ev_d5 = event(level_id, 5, "system_alert", {
        "sender": "Панель Роутера",
        "subject": "Аудит сети",
        "body": "Интернет стал медленным. Вы зашли в панель роутера. Проверьте подключенные устройства.",
        "ui_type": "network_map"
    }, "Network Security")
    db.add(ev_d5); await db.flush()
    db.add_all([
        choice(ev_d5.id, "Завершить аудит (Безопасно)", 0, 35, "Вы обнаружили и отключили неизвестное устройство! Трафик восстановлен."),
        choice(ev_d5.id, "Завершить аудит (Уязвимо)", -40, -15, "Хакер остался в вашей сети и продолжает красть данные."),
    ])

    # 2.6 Счет за стриминг (Email Inspector)
    ev_d6 = event(level_id, 6, "email", {
        "sender": "Служба поддержки Netflix",
        "subject": "Счет за стриминг",
        "real_email": "no-reply@billing-kino-update.xyz",
        "body": "Ваша подписка на Кино-Сервис истекает сегодня. Обновите платежные данные.",
        "ui_type": "email_inspector"
    })
    db.add(ev_d6); await db.flush()
    db.add_all([
        choice(ev_d6.id, "В спам", 0, 35, "Отлично! Проверка реального адреса отправителя спасла ваши деньги."),
        choice(ev_d6.id, "Оплатить", -60, -20, "Вы ввели данные карты на фишинговом сайте.", {"terminal": "> [CRITICAL] CARD_DATA_EXFILTRATED\n> FUNDS_DRAINED"}),
    ])

    # 2.7 Подтверждение от робота (Captcha Trap)
    ev_d7 = event(level_id, 7, "system_alert", {
        "sender": "Браузер",
        "subject": "Загрузка субтитров",
        "body": "Вы пытаетесь скачать субтитры. Сайт просит подтвердить, что вы человек.",
        "ui_type": "captcha_trap"
    })
    db.add(ev_d7); await db.flush()
    db.add_all([
        choice(ev_d7.id, "Блокировать уведомления", 0, 35, "Правильный выбор! Вы не дали вредоносному сайту отправлять вам спам и вирусы."),
        choice(ev_d7.id, "Разрешить уведомления", -50, -20, "Теперь ваш рабочий стол завален рекламными пушами с вирусами!"),
    ])

    # 2.8 Домашний сервер (Password Builder)
    ev_d8 = event(level_id, 8, "system_alert", {
        "sender": "Конфигурация NAS",
        "subject": "Защита архива",
        "body": "Вы настроили домашний сетевой диск (NAS). Придумайте надежный пароль администратора.",
        "title": "Создание пароля NAS",
        "ui_type": "password_builder"
    })
    db.add(ev_d8); await db.flush()
    db.add_all([
        choice(ev_d8.id, "Сохранить надежный пароль", 0, 35, "Отлично! Взломать такой сложный пароль методом перебора практически невозможно."),
        choice(ev_d8.id, "Сохранить слабый пароль", -50, -20, "Слишком просто! Хакеры подберут такой пароль за пару минут."),
    ])

    # 2.9 Спам запросами (MFA Fatigue)
    ev_d9 = event(level_id, 9, "system_alert", {
        "title": "Попытка входа",
        "sender": "Система авторизации",
        "subject": "Запрос доступа",
        "body": "Вы спите, и вдруг телефон начинает вибрировать. Хакеры спамят вас запросами на авторизацию (MFA Fatigue), надеясь, что вы случайно нажмете 'Да'.",
        "ui_type": "auth_push"
    })
    db.add(ev_d9); await db.flush()
    db.add_all([
        choice(ev_d9.id, "Нет, заблокировать", 0, 40, "Отличная выдержка! Атака измором (MFA Fatigue) не сработала. Вы защитили аккаунт.",
               None,
               "MFA Fatigue (утомление от MFA) — это атака, при которой хакер непрерывно отправляет запросы на подтверждение входа, надеясь, что жертва нажмет 'Да' просто чтобы остановить уведомления.",
               "Правило: Никогда не подтверждайте вход, который вы не инициировали лично. Если запросов слишком много — немедленно смените пароль, так как хакер уже знает ваши учетные данные."),
        choice(ev_d9.id, "Да, это я", -100, -40, "Если вы нажмете 'Да' просто чтобы уведомления прекратились — злоумышленники получат доступ к аккаунту.", 
               {"terminal": "> [SUCCESS] MFA_BYPASSED\n> ACCESS_GRANTED: DUMPING_STORAGE"},
               "MFA Fatigue (утомление от MFA) — это атака, при которой хакер непрерывно отправляет запросы на подтверждение входа, надеясь, что жертва нажмет 'Да' просто чтобы остановить уведомления.",
               "Правило: Никогда не подтверждайте вход, который вы не инициировали лично. Если запросов слишком много — немедленно смените пароль, так как хакер уже знает ваши учетные данные."),
    ])

    # 2.10 Звонок из Банка (Vishing)
    ev_d10 = event(level_id, 10, "messenger", {
        "title": "Служба безопасности",
        "sender": "900",
        "body": "Звонок с номера 900.",
        "ui_type": "incoming_call"
    })
    db.add(ev_d10); await db.flush()
    db.add_all([
        choice(ev_d10.id, "Отклонить вызов", 0, 45, "Верно! Подмена номера (Спуфинг) — частый прием. Настоящий банк не звонит с такими просьбами."),
        choice(ev_d10.id, "Принять вызов", -100, -50, "Вы поверили мошенникам. Настоящий банк никогда не просит продиктовать коды или перевести деньги на 'безопасный счет'.", {"terminal": "> [SUCCESS] SOCIAL_ENGINEERING_OK\n> ASSETS_DRAINED"}),
    ])
