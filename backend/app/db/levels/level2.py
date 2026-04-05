import uuid
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.models import Level
from .utils import event, choice

async def seed_level2(db: AsyncSession, level_id: uuid.UUID) -> None:
    # 2.1 Smart Vacuum (Smartphone Simulation)
    ev_d1 = event(level_id, 1, "system_alert", {
        "sender": "SmartClean V3",
        "subject": "Настройка нового устройства",
        "body": "Ваш робот-пылесос SmartClean V3 почти готов. Пожалуйста, завершите настройку прав доступа через приложение.",
        "ui_type": "smart_vacuum"
    }, "Privacy")
    db.add(ev_d1); await db.flush()
    db.add_all([
        choice(ev_d1.id, "Применить (Безопасно)", 0, 30, "Отлично! Вы выдали только необходимые права (Wi-Fi и Обновления). Попытки слежки через микрофон и контакты заблокированы."),
        choice(ev_d1.id, "Применить (Неправильно)", -40, -10, "Ошибка в настройке прав доступа! Вы либо оставили лишние разрешения, либо отключили критически важные функции."),
    ])

    # 2.2 Tax Letter (File Inspector Upgrade)
    ev_d2 = event(level_id, 2, "system_alert", {
        "sender": "ФНС России (Служба уведомлений)",
        "subject": "Срочное уведомление о задолженности по налогам",
        "body": "Уважаемый налогоплательщик, у вас обнаружена задолженность. Ознакомьтесь с постановлением во вложении.",
        "ui_type": "file_inspector",
        "file_name": "Постановление_О_Взыскании_№2024-432.pdf.exe",
        "file_size": "248 KB",
        "file_date": "05.04.2025",
        "file_icon": "📄",
        "metadata": {
            "real_extension": ".exe",
            "detected_type": "Application/x-msdos-program",
            "digital_signature": "Отсутствует",
            "virus_scan": "Подозрение на Trojan.Win32.Ransom"
        }
    }, "Malware")
    db.add(ev_d2); await db.flush()
    db.add_all([
        choice(ev_d2.id, "Проверить расширение -> В корзину", 0, 35, "Браво! Вы заметили двойное расширение .pdf.exe и не запустили вредоносное ПО."),
        choice(ev_d2.id, "Открыть документ", -70, -30, "Критическая ошибка! Вы запустили вирус-шифровальщик. Все ваши личные файлы теперь заблокированы.", {"terminal": "> [CRITICAL] FS_ENCRYPTION_STARTED\n> KEY_GEN_COMPLETE\n> SEND_BTC_TO_DECRYPT"}),
    ])

    # 2.3 Быстрый вход (URL Inspector Upgrade)
    ev_d3 = event(level_id, 3, "system_alert", {
        "sender": "Google Login Services",
        "subject": "Подтвердите личность",
        "body": "Сервис 'HomeOffice_Tools' запрашивает доступ к вашему Google-аккаунту.",
        "ui_type": "url_inspector",
        "display_text": "accounts.google.com/signin",
        "real_url": "http://google-account-verify.sh-tools.net/login",
        "metadata": {
            "protocol": "HTTP (Незащищенный)",
            "domain_age": "2 дня",
            "security_rank": "Низкий (Фишинг)"
        }
    }, "Phishing")
    db.add(ev_d3); await db.flush()
    db.add_all([
        choice(ev_d3.id, "Заблокировать запрос", 0, 35, "Верно! Вы проверили реальный адрес в URL-инспекторе и увидели, что это не настоящий домен Google."),
        choice(ev_d3.id, "Авторизоваться", -60, -25, "Ваши учетные данные похищены! Это был классический фишинг через похожий домен (Typosquatting).", {"terminal": "> [ALERT] CREDENTIALS_LEAKED\n> SESSION_ID_STOLEN"}),
    ])

    # 2.4 Курьер у двери (Smart Door Camera)
    ev_d4 = event(level_id, 4, "system_alert", {
        "sender": "SmartHome | Intercom",
        "subject": "Входящий вызов в подъезд",
        "body": "Курьер приехал, откройте дверь в подъезд. Оставил посылку у двери.",
        "ui_type": "smart_door",
        "camera_name": "Камера подъезда (Entry)",
        "is_suspicious": True
    }, "Social Engineering")
    db.add(ev_d4); await db.flush()
    db.add_all([
        choice(ev_d4.id, "Игнорировать / Отказать", 0, 35, "Идеально! На камере был подозрительный человек, не похожий на курьера. Вы защитили свой дом."),
        choice(ev_d4.id, "Открыть дверь", -80, -30, "Никогда не открывайте дверь незнакомцам, не убедившись в их личности. Вы впустили злоумышленника.", {"terminal": "> [ALERT] PHYSICAL_BREACH_DETECTED\n> SMART_HOME_COMPROMISED"}),
    ])

    # 2.5 Аудит домашней сети (Network Map Upgrade)
    ev_d5 = event(level_id, 5, "system_alert", {
        "sender": "Router Control Panel",
        "subject": "Обнаружено неопознанное устройство",
        "body": "Ваш роутер сообщает о подключении нового устройства с подозрительной активностью. Проведите аудит сети.",
        "ui_type": "network_map",
        "discovery_mode": "Manual"
    }, "Network Security")
    db.add(ev_d5); await db.flush()
    db.add_all([
        choice(ev_d5.id, "Отключить неизвестный узел (Безопасно)", 0, 35, "Вы нашли 'Unknown_Android' и заблокировали его. Ваша домашняя сеть снова в безопасности."),
        choice(ev_d5.id, "Игнорировать (Уязвимо)", -50, -20, "Плохо! Хакер остался в сети и теперь может перехватывать ваш трафик (Man-in-the-Middle)."),
    ])

    # 2.6 Капча на сайте (Captcha Trap Upgrade)
    ev_d6 = event(level_id, 6, "system_alert", {
        "sender": "Cloud-File-Storage",
        "subject": "Файл готов к скачиванию",
        "body": "Чтобы начать загрузку 'Subtitles.zip', подтвердите, что вы не робот, нажав 'Разрешить' в окне браузера.",
        "ui_type": "captcha_trap"
    }, "Phishing")
    db.add(ev_d6); await db.flush()
    db.add_all([
        choice(ev_d6.id, "Блокировать / Закрыть", 0, 35, "Верно! Это 'Captcha-ловушка'. Нажимая 'Разрешить', вы даете сайту право засыпать вас вирусной рекламой."),
        choice(ev_d6.id, "Разрешить уведомления", -40, -15, "Теперь ваш браузер заражен рекламным движком (Adware). Вы будете постоянно видеть спам-уведомления."),
    ])
