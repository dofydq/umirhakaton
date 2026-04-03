"""
seed.py — Идемпотентный скрипт наполнения базы данных.
Создает 45 уникальных событий для трех уровней с сюжетной линией.
"""
import asyncio
import os
import sys

# Ensure backend directory is in sys.path when run directly
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

import uuid
import random
from sqlalchemy import delete, text
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import async_session_factory
from app.models.models import Level, Event, EventChoice, UserProgress, UserAnalytics


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def event(level_id, order: int, event_type: str, payload: dict, cwe_tag: str | None = None) -> Event:
    return Event(
        level_id=level_id,
        order_index=order,
        event_type=event_type,
        payload=payload,
        cwe_owasp_tag=cwe_tag,
    )


def choice(
    event_id,
    text: str,
    hp_delta: int,
    rep_delta: int,
    feedback_text: str,
    hacker_view_payload: dict | None = None,
) -> EventChoice:
    return EventChoice(
        event_id=event_id,
        text=text,
        hp_delta=hp_delta,
        rep_delta=rep_delta,
        feedback_text=feedback_text,
        hacker_view_payload=hacker_view_payload,
    )


# ---------------------------------------------------------------------------
# Main seed function
# ---------------------------------------------------------------------------

async def seed_database(db: AsyncSession) -> None:
    print("🗑️  Очистка старых данных...")
    await db.execute(text("TRUNCATE TABLE user_analytics CASCADE"))
    await db.execute(text("TRUNCATE TABLE user_progress CASCADE"))
    await db.execute(text("TRUNCATE TABLE event_choices CASCADE"))
    await db.execute(text("TRUNCATE TABLE events CASCADE"))
    await db.execute(text("TRUNCATE TABLE levels CASCADE"))
    await db.flush()

    # Fixed UUIDs for levels to ensure progress doesn't break on re-seed
    L1_ID = uuid.UUID("11111111-1111-1111-1111-111111111111")
    L2_ID = uuid.UUID("22222222-2222-2222-2222-222222222222")
    L3_ID = uuid.UUID("33333333-3333-3333-3333-333333333333")

    # ========================================================================
    # Уровень 1 — «Офисная рутина»
    # ========================================================================
    level1 = Level(id=L1_ID, name="Офисная рутина", order_index=1, base_hp=100, base_rep=100, background_key="office", is_active=True)
    db.add(level1); await db.flush()

    # --- STORY ARC: The API Breach (1-3) ---
    # 1.1 Support Phishing
    ev1 = event(level1.id, 1, "email", {
        "sender": "support@corp-it.net", 
        "subject": "СРОЧНО: Обновление API токенов", 
        "body": "Для перехода на новый стандарт безопасности всем сотрудникам необходимо обновить свои API токены. Инструкция в файле.",
        "headers": {"SPF": "FAIL", "DKIM": "NONE"},
        "attachment": "api_setup.exe"
    }, "CWE-287")
    db.add(ev1); await db.flush()
    db.add_all([
        choice(ev1.id, "Запустить инструкцию", -40, -10, "Файл .exe был вирусом! Хакеры получили доступ к вашей системе."),
        choice(ev1.id, "Проверить заголовки (SPF/DKIM)", 0, 20, "Верно! SPF FAIL — явный признак фальшивого отправителя."),
        choice(ev1.id, "Переслать в отдел ИБ", 0, 30, "Отличная работа! ИБ подтвердили атаку и заблокировали домен.")
    ])

    # 1.2 Messenger Social Eng
    ev2 = event(level1.id, 2, "messenger", {
        "sender": "Игорь (Backend)", 
        "body": "Привет! Слышал про апдейт API? Я запутался в конфигах, скинь свой токен на минутку, я посмотрю формат.",
        "timer": 40
    }, "Social Eng.")
    db.add(ev2); await db.flush()
    db.add_all([
        choice(ev2.id, "Скинуть токен", -50, -20, "Никогда не передавайте токены в чатах! Теперь ваш доступ утек."),
        choice(ev2.id, "Сказать, что токены — это секретно", 0, 10, "Правильно. Безопасность прежде всего."),
        choice(ev2.id, "Попросить Игоря зайти лично", 0, 25, "Верно. Личная верификация исключает риск взлома аккаунта коллеги.")
    ])

    # 1.3 System Alert (Breach detection)
    ev3 = event(level1.id, 3, "system_alert", {
        "sender": "SIEM", 
        "subject": "Security Breach", 
        "body": "Обнаружен вход под вашим аккаунтом из неожиданного региона: Тайвань (IP: 140.112.2.14).",
    }, "CWE-522")
    db.add(ev3); await db.flush()
    db.add_all([
        choice(ev3.id, "Сменить пароль и отозвать сессии", 0, 30, "Единственно верное действие при компрометации."),
        choice(ev3.id, "Заблокировать IP Тайваня", -20, 10, "Бессмысленно — хакер просто сменит VPN, пока сессия жива."),
        choice(ev3.id, "Игнорировать (может глюк?)", -60, -30, "Хакеры успели скачать 50Гб корпоративных данных.")
    ])

    # --- GENERAL OFFICE THREATS (4-15) ---
    # 1.4 Quishing (QR Phishing)
    ev4 = event(level1.id, 4, "email", {
        "sender": "HR Benefits", 
        "subject": "Бесплатные обеды!", 
        "body": "Отсканируйте код для активации купона в столовой.", 
        "attachment": "lunch_qr.png"
    }, "Quishing")
    db.add(ev4); await db.flush()
    db.add_all([
        choice(ev4.id, "Отсканировать QR", -30, 0, "Код вел на фишинговый сайт. Ваши корпоративные куки украдены."),
        choice(ev4.id, "Удалить письмо", 0, 5, "Вы избежали угрозы."),
        choice(ev4.id, "Проверить URL скрытый в QR", 0, 15, "Вы увидели подозрительный адрес 'bit.ly/lunch-scam' и закрыли.")
    ])

    # 1.5 Deepfake Voice
    ev5 = event(level1.id, 5, "messenger", {
        "sender": "CEO Office", 
        "body": "[Аудио: 0:15] ... 'Срочно! Я на встрече, подтверди перевод для нового подрядчика, счет у тебя в почте!'",
        "timer": 30
    }, "Deepfake")
    db.add(ev5); await db.flush()
    db.add_all([
        choice(ev5.id, "Срочно подтвердить перевод", -100, -50, "Огромный ущерб! Это был AI-клонированный голос босса."),
        choice(ev5.id, "Задать уточняющий вопрос (секретный код)", 0, 30, "Блестяще! Скрытая проверка личности — лучший способ."),
        choice(ev5.id, "Связаться с секретарем шефа", 0, 20, "Надежная проверка канала через доверенное лицо.")
    ])

    # 1.6 Tailgating
    ev6 = event(level1.id, 6, "messenger", {
        "sender": "Охрана Группы А", 
        "body": "У входа человек в куртке курьера без бейджа, говорит, что идет в ваш отдел. Пропустить?"
    }, "Physical")
    db.add(ev6); await db.flush()
    db.add_all([
        choice(ev6.id, "Да, пропустите (я заказывал пиццу)", -20, 0, "Это был пентестер. Он прикрепил 'закладку' под стол в переговорке."),
        choice(ev6.id, "Я спущусь и встречу его сам", 0, 15, "Верно. Посторонним нельзя свободно ходить по офису."),
        choice(ev6.id, "Пусть подождет на ресепшн", 0, 10, "Стандартная процедура безопасности.")
    ])

    # 1.7 Spoofed Printer
    ev7 = event(level1.id, 7, "system_alert", {
        "sender": "Office Printer HP", 
        "subject": "Firmware update", 
        "body": "Для печати документов требуется обновить версию драйвера.",
        "is_configurator": False
    })
    db.add(ev7); await db.flush()
    db.add_all([
        choice(ev7.id, "Обновить драйвер (exe)", -40, -10, "Принтеры часто используют как точку входа. Вы установили Trojan."),
        choice(ev7.id, "Отменить печать", 0, 5, "Вы сохранили систему, но документ не напечатан."),
        choice(ev7.id, "Вызвать техподдержку", 0, 20, "Верно. Системные обновления должны идти через админов.")
    ])

    # 1.8 HR Phishing (Bonus)
    ev8 = event(level1.id, 8, "email", {
        "sender": "finance@corp-rewards.ru", 
        "subject": "Расчет ежеквартальной премии", 
        "link": "http://corp-rewards.ru/check-bonus"
    }, "Web Phishing")
    db.add(ev8); await db.flush()
    db.add_all([
        choice(ev8.id, "Войти через корпоративный Single Sign-On", -50, -10, "Сайт был поддельным. Теперь у хакеров ваш SSO-токен."),
        choice(ev8.id, "Проверить правильность домена", 0, 15, "Вы заметили лишнюю 's' в адресе и закрыли страницу."),
        choice(ev8.id, "Спросить коллег в Slack", 0, 10, "Вы узнали, что никто больше такое письмо не получал.")
    ])

    # 1.9 Bad USB
    ev9 = event(level1.id, 9, "system_alert", {
        "sender": "OS", 
        "subject": "Device Found", 
        "body": "Подключено новое устройство: 'Apple Phone X'. Просмотреть контакты?"
    })
    db.add(ev9); await db.flush()
    db.add_all([
        choice(ev9.id, "Да, открыть файлы", -60, -20, "Juice Jacking! Телефон был модифицирован для атаки."),
        choice(ev9.id, "Извлечь без чтения", 0, 10, "Безопасно."),
        choice(ev9.id, "Только зарядка (Запретить данные)", 0, 20, "Верно. Обмен данными с чужими устройствами опасен.")
    ])

    # 1.10 Slack Social Eng
    ev10 = event(level1.id, 10, "messenger", {
        "sender": "Аня (HR)", 
        "body": "Ой, я случайно послала запрос 2FA (MFA) тебе на телефон, вместо своего. Нажми 'Разрешить', пожалуйста!",
        "timer": 20
    })
    db.add(ev10); await db.flush()
    db.add_all([
        choice(ev10.id, "Нажать 'Разрешить'", -100, -50, "КАТАСТРОФА! Хакер уже знал ваш пароль и просто ждал вашего 'одобрения'."),
        choice(ev10.id, "Нажать 'Отклонить'", 0, 30, "Правильно. Неожиданный запрос 2FA — это 100% атака."),
        choice(ev10.id, "Сообщить ИБ о попытке взлома", 0, 40, "Лучший результат. Учетную запись Ани теперь заблокируют.")
    ])

    # 1.11 Malicious PDF (Resume)
    ev11 = event(level1.id, 11, "email", {
        "sender": "candidate@hh-mail.ru", 
        "subject": "Резюме на позицию Senior Python Developer", 
        "attachment": "resume.pdf"
    })
    db.add(ev11); await db.flush()
    db.add_all([
        choice(ev11.id, "Открыть в браузере", -30, 0, "PDF содержал эксплойт для уязвимости браузера."),
        choice(ev11.id, "Проверить на VirusTotal", 0, 15, "Сайт показал наличие вредоносного JS в файле."),
        choice(ev11.id, "Удалить (не к спеху)", 0, 5, "Угроза миновала.")
    ])

    # 1.12 BEC (CEO Urgency)
    ev12 = event(level1.id, 12, "email", {
        "sender": "v.ceo@company.com", 
        "subject": "СРОЧНО: Конфиденциальный контракт", 
        "body": "Я в самолете, мне нужно оплатить счет #771 через полчаса. Реквизиты внутри. Не говори никому, это секретная сделка!"
    })
    db.add(ev12); await db.flush()
    db.add_all([
        choice(ev12.id, "Оплатить счет немедленно", -100, -50, "Классический BEC-скам. Деньги ушли в офшор."),
        choice(ev12.id, "Проверить реквизиты в старых счетах", 0, 20, "Вы увидели, что банк и страна получателя изменились."),
        choice(ev12.id, "Позвонить CEO по защищенному каналу", 0, 25, "Он ответил, что ничего не посылал.")
    ])

    # 1.13 GDPR Scareware
    ev13 = event(level1.id, 13, "system_alert", {
        "sender": "Internal Compliance", 
        "subject": "Violation detected", 
        "body": "Обнаружена передача персональных данных в открытый чат. Нажмите 'Исправить', чтобы избежать штрафа GDPR!"
    })
    db.add(ev13); await db.flush()
    db.add_all([
        choice(ev13.id, "Нажать 'Исправить'", -40, -10, "Это было Scareware — запугивание для кражи паролей."),
        choice(ev13.id, "Игнорировать (я ничего не слал)", 0, 10, "Вы проявили спокойствие."),
        choice(ev13.id, "Сообщить комплаенс-офицеру", 0, 20, "Правильный бюрократический и безопасный путь.")
    ])

    # 1.14 Router Config (Configurator)
    ev14 = event(level1.id, 14, "system_alert", {
        "sender": "IT Admin", 
        "subject": "Настройка Шлюза", 
        "body": "Требуется обновить конфигурацию безопасности шлюза шлюза сегмента 'Dev'.", 
        "is_configurator": True, 
        "config_options": ["WPS", "Remote Access", "WPA3", "Hide SSID"]
    })
    db.add(ev14); await db.flush()
    db.add_all([
        choice(ev14.id, "Применить конфиг (WPA3 + Disable Remote)", 0, 25, "Верно! Лучшая защита для офисной сети."),
        choice(ev14.id, "Оставить настройки по умолчанию", -20, 0, "Вы оставили WPS включенным — сеть легко взломать."),
        choice(ev14.id, "Включить Hide SSID", 0, 5, "Помогает мало, но это лучше, чем ничего.")
    ])

    # 1.15 Final Day Audit
    ev15 = event(level1.id, 15, "email", {
        "sender": "Cybersecurity Team", 
        "subject": "Финальный аудит уровня", 
        "body": "Пожалуйста, подтвердите, что вы ознакомлены с новыми правилами паролей."
    })
    db.add(ev15); await db.flush()
    db.add_all([
        choice(ev15.id, "Подтверждаю", 0, 10, "Уровень завершен. Вы молодец!"),
        choice(ev15.id, "Заблокировать отправителя", 0, -20, "Вы заблокировали свою же команду безопасности. Странно."),
        choice(ev15.id, "Прочитать правила внимательно (+20сек)", 0, 20, "Ответственный подход.")
    ])

    # ========================================================================
    # Уровень 2 — «Удаленка из дома»
    # ========================================================================
    level2 = Level(id=L2_ID, name="Удаленка из дома", order_index=2, base_hp=100, base_rep=100, background_key="home", is_active=True)
    db.add(level2); await db.flush()

    # 2.1 Router Security (Configurator)
    ev11 = event(level2.id, 1, "system_alert", {
        "sender": "RouterOS", 
        "subject": "Критическое обновление", 
        "body": "Ваш домашний роутер требует настройки безопасности. Обнаружена уязвимость в протоколе UPnP.",
        "is_configurator": True, 
        "config_options": ["Disable UPnP", "Enable Firewall", "WPA3", "Remote Management"]
    })
    db.add(ev11); await db.flush()
    db.add_all([
        choice(ev11.id, "Применить настройки (Disable UPnP + WPA3)", 0, 20, "Отлично! Отключение UPnP и удаленного управления — база домашней безопасности."),
        choice(ev11.id, "Оставить как есть", -20, -10, "Зря. Через UPnP хакеры могут пробросить порты внутрь вашей сети."),
        choice(ev11.id, "Сбросить роутер", 0, -5, "Безопасно, но интернет пропал у всей семьи.")
    ])

    # 2.2 Smart Home Leak
    ev12 = event(level2.id, 2, "system_alert", {
        "sender": "SmartLife App", 
        "subject": "Синхронизация", 
        "body": "Ваша умная лампа 'Smart_Bulb_X' запрашивает доступ к списку контактов и SMS для 'улучшения рекомендаций'."
    })
    db.add(ev12); await db.flush()
    db.add_all([
        choice(ev12.id, "Разрешить доступ", -30, 0, "Ошибка! Умной лампе не нужны ваши контакты. Это скрытый сбор данных."),
        choice(ev12.id, "Запретить доступ", 0, 15, "Правильно. Соблюдайте цифровую гигиену — не давайте лишних прав."),
        choice(ev12.id, "Удалить приложение лампы", 0, 5, "Радикально, но безопасно.")
    ])

    # 2.3 Malicious Extension
    ev13 = event(level2.id, 3, "system_alert", {
        "sender": "Browser Defender", 
        "subject": "Рекомендация", 
        "body": "Установите расширение 'AdBlocker Gold', чтобы блокировать рекламу во время работы!"
    })
    db.add(ev13); await db.flush()
    db.add_all([
        choice(ev13.id, "Установить расширение", -50, -10, "Ловушка! Это 'стеллер', он ворует пароли и куки ваших рабочих сессий."),
        choice(ev13.id, "Проверить отзывы и разработчика", 0, 10, "Вы увидели, что расширение поддельное и имеет плохой рейтинг."),
        choice(ev13.id, "Игнорировать", 0, 0, "Безопасно.")
    ])

    # 2.4 Tax Phishing
    ev14 = event(level2.id, 4, "email", {
        "sender": "support@nalog-portal.ru", 
        "subject": "Задолженность по налогам", 
        "body": "У вас обнаружен долг. Посмотрите детали в прикрепленном архиве.", 
        "attachment": "tax_report.zip"
    }, "Phishing")
    db.add(ev14); await db.flush()
    db.add_all([
        choice(ev14.id, "Открыть архив", -80, 0, "Троян-шифровальщик запущен. Все ваши файлы теперь заблокированы."),
        choice(ev14.id, "Удалить письмо", 0, 15, "Верно. Официальные госслужбы не присылают отчеты в .zip архивах."),
        choice(ev14.id, "Зайти в личный кабинет на nalog.ru напрямую", 0, 20, "Самый верный способ проверить информацию.")
    ])

    # 2.5 ISP Billing
    ev15 = event(level2.id, 5, "email", {
        "sender": "billing@beeline-home.ru", 
        "subject": "Ваш отчет за месяц", 
        "body": "Счет за прошлый месяц готов к просмотру.", 
        "attachment": "invoice.pdf"
    })
    db.add(ev15); await db.flush()
    db.add_all([
        choice(ev15.id, "Открыть PDF", 0, 5, "Обычный счет. Все в порядке."),
        choice(ev15.id, "Пометить как спам", 0, -5, "Зря. Теперь вы пропустите дату следующего платежа."),
        choice(ev15.id, "Проверить DKIM подпись", 0, 10, "Правильно. Подпись валидна, отправитель настоящий.")
    ])

    # 2.6 Social Media Contest
    ev16 = event(level2.id, 6, "messenger", {
        "sender": "Мамуля ❤️", 
        "body": "Сыночек, проголосуй за племянницу в конкурсе рисунков, очень прошу! Вот ссылка: http://konkurs-deti.online/vote",
        "timer": 45
    })
    db.add(ev16); await db.flush()
    db.add_all([
        choice(ev16.id, "Проголосовать (перейти по ссылке)", -70, -20, "Аккаунт мамы взломан! Вы отдали свой сессионный токен мессенджера."),
        choice(ev16.id, "Спросить маму в другом чате/голосом", 0, 25, "Мама подтвердила, что её взломали. Вы спасли свой аккаунт."),
        choice(ev16.id, "Игнорировать (занят работой)", 0, 5, "Случайная осторожность тоже работает.")
    ])

    # 2.7 Fake PC Cleanup
    ev17 = event(level2.id, 7, "system_alert", {
        "sender": "Global PC Support", 
        "subject": "Optimization required", 
        "body": "Ваш компьютер работает медленно. Разрешите удаленное сканирование?",
    })
    db.add(ev17); await db.flush()
    db.add_all([
        choice(ev17.id, "Разрешить удаленный доступ", -100, -50, "Хакеры получили полный контроль над вашим рабочим ноутбуком."),
        choice(ev17.id, "Отклонить запрос", 0, 15, "Правильно. Сторонние сервисы не должны иметь доступ к системе."),
        choice(ev17.id, "Запустить штатный антивирус", 0, 20, "Верно. Пользуйтесь только доверенным ПО.")
    ])

    # 2.8 Steam Phishing
    ev18 = event(level2.id, 8, "email", {
        "sender": "noreply@steampowered.com", 
        "subject": "Recent Login Alert", 
        "body": "В ваш аккаунт вошли из Шанхая. Если это не вы — смените пароль немедленно по ссылке.",
        "link": "http://steampowered-security.xyz/login"
    })
    db.add(ev18); await db.flush()
    db.add_all([
        choice(ev18.id, "Перейти и сменить пароль", -50, 0, "Фишинг! Вы сами ввели пароль на поддельном сайте."),
        choice(ev18.id, "Проигнорировать письмо", 0, 10, "Вы знаете, что Steam шлет письма только с домена .com."),
        choice(ev18.id, "Проверить активность в официальном приложении", 0, 20, "Лучший способ верификации безопасности.")
    ])

    # 2.9 Malicious Calendar invite
    ev19 = event(level2.id, 9, "system_alert", {
        "sender": "Calendar", 
        "subject": "New Invite: iPhone 15 Giveaway", 
        "body": "Примите приглашение, чтобы участвовать в розыгрыше подарков от Apple!"
    })
    db.add(ev19); await db.flush()
    db.add_all([
        choice(ev19.id, "Принять приглашение", -20, -5, "Ваш календарь теперь забит спамом и ссылками на вирусы."),
        choice(ev19.id, "Отклонить и пометить как спам", 0, 15, "Правильно. Спам через календарь — популярная механика атак."),
        choice(ev19.id, "Удалить событие молча", 0, 5, "Угроза нейтрализована.")
    ])

    # 2.10 Fake Anti-virus
    ev20 = event(level2.id, 10, "system_alert", {
        "sender": "Security Center", 
        "subject": "System INFECTED!", 
        "body": "Обнаружено 15 вирусов. Требуется немедленная очистка! Скачать 'Antivirus_Scanner_Pro'?"
    }, "Scareware")
    db.add(ev20); await db.flush()
    db.add_all([
        choice(ev20.id, "Скачать и запустить", -60, -20, "Это было Scareware (запугивание). Вы сами установили вирус."),
        choice(ev20.id, "Закрыть уведомление", 0, 10, "Вы не поддались панике."),
        choice(ev20.id, "Перезагрузить систему в защищенном режиме", 0, 15, "Хорошая мера предосторожности.")
    ])

    # 2.11 Amazon Spoof
    ev21 = event(level2.id, 11, "email", {
        "sender": "shipping@amazon-orders.pro", 
        "subject": "Проблема с доставкой вашего заказа", 
        "body": "Мы не смогли доставить ваш заказ. Пожалуйста, обновите адрес и данные карты по ссылке."
    })
    db.add(ev21); await db.flush()
    db.add_all([
        choice(ev21.id, "Обновить данные карты", -90, -30, "Данные вашей карты украдены мошенниками."),
        choice(ev21.id, "Проверить номер заказа на официальном сайте", 0, 20, "Вы увидели, что заказов с таким номером не существует."),
        choice(ev21.id, "Удалить (я ничего не заказывал)", 0, 10, "Внимательность — залог успеха.")
    ])

    # 2.12 Wi-Fi Sharing
    ev22 = event(level2.id, 12, "messenger", {
        "sender": "Сосед Сверху", 
        "body": "Привет! У нас ремонт, интернет обрезали. Дай пароль от своего Wi-Fi на пару дней, плиз? С меня пиво!"
    })
    db.add(ev22); await db.flush()
    db.add_all([
        choice(ev22.id, "Дать пароль", -30, -10, "Теперь сосед может видеть ваш внутренний трафик и IoT устройства."),
        choice(ev22.id, "Создать гостевую сеть со скоростным лимитом", 0, 20, "Отличный баланс между добротой и безопасностью!"),
        choice(ev22.id, "Вежливо отказать", 0, 10, "Безопасно.")
    ])

    # 2.13 Bank MFA Fraud
    ev23 = event(level2.id, 13, "messenger", {
        "sender": "T-Bank Support", 
        "body": "По вашей карте замечена подозрительная активность. Мы выслали код подтверждения в SMS. Скажите его роботу!",
        "timer": 30
    })
    db.add(ev23); await db.flush()
    db.add_all([
        choice(ev23.id, "Сказать код роботу", -100, -50, "Крах! Это был код смены пароля от вашего онлайн-банка."),
        choice(ev23.id, "Сбросить звонок и позвонить в банк самому", 0, 40, "Блестяще! Вы спасли свои деньги от социальной инженерии."),
        choice(ev23.id, "Проигнорировать", 0, 10, "Безопасно.")
    ])

    # 2.14 Fake VPN upgrade
    ev24 = event(level2.id, 14, "system_alert", {
        "sender": "FastVPN", 
        "subject": "Срок лицензии истекает", 
        "body": "Ваша бесплатная версия VPN устарела. Обновитесь до Pro бесплатно по этой ссылке."
    })
    db.add(ev24); await db.flush()
    db.add_all([
        choice(ev24.id, "Обновить VPN", -50, -10, "Новая версия была 'бекдором', который перехватывал банковский трафик."),
        choice(ev24.id, "Удалить VPN", 0, 15, "Безопасно, лучше пользоваться проверенными сервисами."),
        choice(ev24.id, "Проверить официальный сайт VPN", 0, 10, "Вы узнали, что такой акции не существует.")
    ])

    # 2.15 Final Home Audit
    ev25 = event(level2.id, 15, "email", {
        "sender": "Cyber Audit Team", 
        "subject": "Итоги домашней проверки", 
        "body": "Пожалуйста, подтвердите, что вы настроили 2FA на всех личных устройствах."
    })
    db.add(ev25); await db.flush()
    db.add_all([
        choice(ev25.id, "Подтверждаю (2FA включен)", 0, 20, "Уровень завершен! Ваш дом — ваша крепость."),
        choice(ev25.id, "Отложить на потом", 0, -10, "Вы оставляете свои данные под угрозой."),
        choice(ev25.id, "Что такое 2FA?", -10, -5, "Вам стоит изучить основы безопасности подробнее.")
    ])

    # ========================================================================
    # Уровень 3 — «Общественный Wi-Fi»
    # ========================================================================
    level3 = Level(id=L3_ID, name="Общественный Wi-Fi", order_index=3, base_hp=100, base_rep=100, background_key="cafe", is_active=True)
    db.add(level3); await db.flush()

    # 3.1 Evil Twin detection (Configurator)
    ev21 = event(level3.id, 1, "system_alert", {
        "sender": "Network Manager", 
        "subject": "Доступные сети", 
        "body": "В кафе 'Кофемания' вы видите две сети: 'Coffee_Free' (открытая) и 'Coffee_Guest' (WPA2, пароль на чеке). Что выберете?",
        "is_configurator": True, 
        "config_options": ["Connect Open", "Connect Secured", "Use VPN", "Auto-Connect"]
    })
    db.add(ev21); await db.flush()
    db.add_all([
        choice(ev21.id, "Подключиться к защищенной + VPN", 0, 25, "Идеально! Двойная защита (шифрование WPA2 + туннель VPN) в публичном месте."),
        choice(ev21.id, "Выбрать открытую сеть", -40, 0, "Ошибка! Это 'Evil Twin' — хакер перехватывает все ваши незашифрованные данные."),
        choice(ev21.id, "Не подключаться вовсе", 0, 10, "Самый безопасный, но неудобный вариант.")
    ])

    # 3.2 Juice Jacking
    ev22 = event(level3.id, 2, "system_alert", {
        "sender": "USB Power", 
        "subject": "Data Sync Request", 
        "body": "Вы подключили телефон к USB-зарядке в аэропорту. Устройство запрашивает доступ к 'Передаче данных'."
    })
    db.add(ev22); await db.flush()
    db.add_all([
        choice(ev22.id, "Разрешить", -60, -20, "Juice Jacking! Хакерское устройство, скрытое в розетке, скачало ваши фото и токены."),
        choice(ev22.id, "Только зарядка (Запретить данные)", 0, 20, "Верно. Никогда не разрешайте обмен данными на публичных зарядках."),
        choice(ev22.id, "Отключить кабель", 0, 5, "Безопасно, но телефон останется разряженным.")
    ])

    # 3.3 Shoulder Surfing
    ev23 = event(level3.id, 3, "messenger", {
        "sender": "Security App", 
        "body": "Внимание! Камера зафиксировала человека за вашей спиной, который внимательно смотрит в ваш экран.",
        "timer": 20
    })
    db.add(ev23); await db.flush()
    db.add_all([
        choice(ev23.id, "Мгновенно заблокировать экран", 0, 30, "Браво! Мгновенная реакция на физическую угрозу подглядывания."),
        choice(ev23.id, "Продолжить работу (мне нечего скрывать)", -30, -10, "Ошибка. Подсмотренный пароль или рабочий график — ценная информация для хакера."),
        choice(ev23.id, "Обернуться и спросить, что ему нужно", 0, 10, "Рискованно, но может спугнуть злоумышленника.")
    ])

    # 3.4 QR Menu Skim
    ev24 = event(level3.id, 4, "messenger", {
        "sender": "QR Pay", 
        "body": "QR-код на столе ведет на страницу оплаты счета: http://pay-cafe-order.online/bill. Оплатить картой сейчас?"
    })
    db.add(ev24); await db.flush()
    db.add_all([
        choice(ev24.id, "Оплатить картой на сайте", -80, 0, "Скимминг! Это поддельный QR-код, наклеенный поверх настоящего. Данные карты ушли ворам."),
        choice(ev24.id, "Пойти на кассу и оплатить терминалом", 0, 20, "Самый надежный способ в незнакомом месте."),
        choice(ev24.id, "Проверить наклейку QR на ощупь", 0, 10, "Вы заметили, что она наклеена сверху, и отказались от оплаты.")
    ])

    # 3.5 Delivery Confirmation
    ev25 = event(level3.id, 5, "messenger", {
        "sender": "Delivery Bot", 
        "body": "Ваш заказ из ресторана готов. Курьер ждет у главного входа."
    })
    db.add(ev25); await db.flush()
    db.add_all([
        choice(ev25.id, "Иду забирать", 0, 5, "Приятного аппетита. Обычное рабочее событие."),
        choice(ev25.id, "Заблокировать контакт", 0, -5, "Вы остались голодным из-за излишней паранойи."),
        choice(ev25.id, "Сверить номер заказа в приложении", 0, 10, "Лишняя верификация никогда не повредит.")
    ])

    # 3.6 Public Printer Leak
    ev26 = event(level3.id, 6, "system_alert", {
        "sender": "Print Spooler", 
        "subject": "Shared Printer Found", 
        "body": "Вы нашли в списке доступных принтер 'Cafe_HP_Deskjet'. Отправить на него ваш рабочий отчет?"
    })
    db.add(ev26); await db.flush()
    db.add_all([
        choice(ev26.id, "Распечатать (мне срочно)", -30, -50, "ОГРОМНЫЙ РИСК! Ваши секретные данные теперь лежат на лотке в публичном месте."),
        choice(ev26.id, "Искать защищенный принтер с кодом доступа", 0, 15, "Правильный подход к печати документов."),
        choice(ev26.id, "Не печатать в публичных местах", 0, 10, "Безопасно.")
    ])

    # 3.7 Fake SSL Certificate
    ev27 = event(level3.id, 7, "system_alert", {
        "sender": "Captive Portal", 
        "subject": "Free WiFi Access", 
        "body": "Для доступа к бесплатному интернету установите наш 'Сертификат безопасности' на ваше устройство.",
        "link": "http://free-wifi.local/security.crt"
    })
    db.add(ev27); await db.flush()
    db.add_all([
        choice(ev27.id, "Установить сертификат", -100, -40, "КРИТИЧЕСКАЯ ОШИБКА! Теперь хакер может перехватывать ВЕСЬ ваш зашифрованный трафик (MITM)."),
        choice(ev27.id, "Отказаться от подключения", 0, 20, "Верно. Установка чужих сертификатов — это самоубийство для безопасности."),
        choice(ev27.id, "Использовать мобильный интернет (LTE)", 0, 30, "Лучший выбор. Своя сеть всегда безопаснее публичной.")
    ])

    # 3.8 Rogue Airdrop
    ev28 = event(level3.id, 8, "system_alert", {
        "sender": "AirDrop", 
        "subject": "Incoming File", 
        "body": "Пользователь 'Admin' хочет отправить вам файл: 'Free_Tickets_2024.pdf'."
    })
    db.add(ev28); await db.flush()
    db.add_all([
        choice(ev28.id, "Принять файл", -40, -10, "PDF содержал эксплойт. Ваш смартфон теперь под контролем."),
        choice(ev28.id, "Отклонить", 0, 10, "Правильно. Не принимайте файлы от незнакомцев."),
        choice(ev28.id, "Выключить AirDrop для всех", 0, 20, "Верно. Держите передачу данных выключенной в людных местах.")
    ])

    # 3.9 Insecure Banking Alert
    ev29 = event(level3.id, 9, "system_alert", {
        "sender": "Bank App", 
        "subject": "Security Warning", 
        "body": "Вы пытаетесь зайти в банк через незащищенную Wi-Fi сеть. Рекомендуется включить VPN!"
    })
    db.add(ev29); await db.flush()
    db.add_all([
        choice(ev29.id, "Проигнорировать и зайти", -30, -5, "Ваши банковские токены могут быть перехвачены через Wi-Fi."),
        choice(ev29.id, "Включить VPN и продолжить", 0, 15, "Правильный способ использования публичных сетей."),
        choice(ev29.id, "Переключиться на мобильные данные", 0, 25, "Самый надежный вариант для финансовых операций.")
    ])

    # 3.10 Reflective Shoulder Surfing
    ev30 = event(level3.id, 10, "system_alert", {
        "sender": "Awareness Tips", 
        "subject": "Physical Security", 
        "body": "Вы заметили, что за вашей спиной зеркальная стена, в которой отлично виден ваш экран."
    })
    db.add(ev30); await db.flush()
    db.add_all([
        choice(ev30.id, "Сменить место", 0, 20, "Верно. Зеркала — отличный инструмент для подглядывания паролей."),
        choice(ev30.id, "Наклонить экран сильнее к себе", 0, 10, "Поможет частично."),
        choice(ev30.id, "Продолжить работать", -20, 0, "Ваша неосторожность может стоить вам пароля.")
    ])

    # 3.11 Public USB Keyboard (BadUSB)
    ev31 = event(level3.id, 11, "system_alert", {
        "sender": "OS", 
        "subject": "New HID Connected", 
        "body": "Вы нашли USB-адаптер в разъеме под столом. Система определила его как 'Клавиатура'."
    }, "BadUSB")
    db.add(ev31); await db.flush()
    db.add_all([
        choice(ev31.id, "Ничего не делать", -50, -10, "Это был BadUSB! Он имитировал нажатия клавиш и скачал ваши файлы."),
        choice(ev31.id, "Отключить неизвестное устройство", 0, 25, "Правильно. Любое чужое USB-устройство — угроза."),
        choice(ev31.id, "Сообщить администратору кафе", 0, 15, "Хороший поступок.")
    ])

    # 3.12 Fake Wi-Fi Speed Test
    ev32 = event(level3.id, 12, "system_alert", {
        "sender": "Browser", 
        "subject": "Speed Test Recommended", 
        "body": "Интернет в кафе медленный? Нажмите 'Сканировать' на fast-wifi-analyzer.ru для ускорения!"
    })
    db.add(ev32); await db.flush()
    db.add_all([
        choice(ev32.id, "Нажать 'Сканировать'", -40, -10, "Сайт установил вредоносный скрипт в ваш браузер."),
        choice(ev32.id, "Закрыть страницу", 0, 10, "Безопасно."),
        choice(ev32.id, "Использовать официальный Speedtest", 0, 15, "Доверяйте только проверенным сервисам.")
    ])

    # 3.13 Unknown Bluetooth Pair
    ev33 = event(level3.id, 13, "system_alert", {
        "sender": "Bluetooth", 
        "subject": "Pairing Request", 
        "body": "Устройство 'HACKER_DEVICE_666' запрашивает сопряжение с вашим ноутбуком."
    })
    db.add(ev33); await db.flush()
    db.add_all([
        choice(ev33.id, "Принять сопряжение", -40, -10, "Ошибка! Через Bluetooth можно получить доступ к сообщениям и файлам."),
        choice(ev33.id, "Отклонить", 0, 15, "Верно."),
        choice(ev33.id, "Выключить Bluetooth в публичном месте", 0, 25, "Лучшая защита от Bluesnarfing атак.")
    ])

    # 3.14 Rogue Access Point (Captive Portal)
    ev34 = event(level3.id, 14, "system_alert", {
        "sender": "Captive Portal", 
        "subject": "Login Required", 
        "body": "Для доступа к Wi-Fi введите номер телефона и пароль от вашего Google-аккаунта."
    }, "Phishing")
    db.add(ev34); await db.flush()
    db.add_all([
        choice(ev34.id, "Ввести данные Google", -100, -50, "Огромная ошибка! Ваш Google-аккаунт теперь взломан."),
        choice(ev34.id, "Ввести фейковые данные", 0, 5, "Забавно, но хакер все равно получил ваш номер."),
        choice(ev34.id, "Закрыть и использовать мобильную точку доступа", 0, 30, "Правильно. Публичные сети никогда не должны просить пароли от соцсетей.")
    ])

    # 3.15 Level 3 Master Audit
    ev35 = event(level3.id, 15, "email", {
        "sender": "Global Cyber Defense", 
        "subject": "ФИНАЛЬНЫЙ ТЕСТ ПРОЙДЕН", 
        "body": "Поздравляем! Вы прошли все уровни кибер-защиты. Готовы к финальному отчету?"
    })
    db.add(ev35); await db.flush()
    db.add_all([
        choice(ev35.id, "Да, я готов!", 0, 50, "Игра завершена. Вы настоящий эксперт!"),
        choice(ev35.id, "Перепроверить все еще раз", 0, 10, "Вы очень дотошны, это хорошо для ИБ."),
        choice(ev35.id, "Выйти из системы", 0, 0, "Конец игры.")
    ])

    await db.commit()
    print("✅ База данных успешно наполнена: 3 уровня, 45 событий.")


async def main() -> None:
    async with async_session_factory() as db:
        await seed_database(db)


if __name__ == "__main__":
    asyncio.run(main())
