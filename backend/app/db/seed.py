"""
seed.py — Идемпотентный скрипт наполнения базы данных.
Создает события для трех уровней с сюжетной линией.
"""
import asyncio
import os
import sys

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

import uuid
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import async_session_factory
from app.models.models import Level, Event, EventChoice, UserProgress, UserAnalytics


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
    attack_theory: str | None = None,
    prevention_rule: str | None = None
) -> EventChoice:
    return EventChoice(
        event_id=event_id,
        text=text,
        hp_delta=hp_delta,
        rep_delta=rep_delta,
        feedback_text=feedback_text,
        attack_theory=attack_theory,
        prevention_rule=prevention_rule,
        hacker_view_payload=hacker_view_payload,
    )


async def seed_database(db: AsyncSession) -> None:
    print("🗑️  Очистка старых данных...")
    await db.execute(text("TRUNCATE TABLE user_analytics CASCADE"))
    await db.execute(text("TRUNCATE TABLE user_progress CASCADE"))
    await db.execute(text("TRUNCATE TABLE event_choices CASCADE"))
    await db.execute(text("TRUNCATE TABLE events CASCADE"))
    await db.execute(text("TRUNCATE TABLE levels CASCADE"))
    await db.flush()

    L1_ID = uuid.UUID("11111111-1111-1111-1111-111111111111")
    L2_ID = uuid.UUID("22222222-2222-2222-2222-222222222222")
    L3_ID = uuid.UUID("33333333-3333-3333-3333-333333333333")

    # ========================================================================
    # Уровень 1 — «Офисная рутина» (10 событий)
    # ========================================================================
    level1 = Level(id=L1_ID, name="Офисная рутина", order_index=1, base_hp=100, base_rep=100, background_key="office", is_active=True)
    db.add(level1); await db.flush()

    # 1.1 Фишинг: Истекает пароль [MALICIOUS]
    ev1 = event(level1.id, 1, "email", {
        "sender": "hr-portal@corp-verify-security.ru",
        "subject": "ВНИМАНИЕ: Срок действия пароля истекает",
        "body": "Ваша учетная запись будет заблокирована через 2 часа. Пожалуйста, подтвердите текущий пароль на нашем внутреннем портале.",
        "headers": {"SPF": "FAIL", "DKIM": "NONE"},
        "link": "http://corp-security-verify.ru/login"
    }, "CWE-287")
    db.add(ev1); await db.flush()
    db.add_all([
        choice(ev1.id, "Перейти по ссылке и подтвердить данные", -70, -20, "Критическая ошибка! Вы отдали свой пароль на фишинговом сайте.", 
               {"terminal": "> SCANNING... PHISHING URL DETECTED.\n> CAPTURING INPUT DATA...\n> SESSION COOKIES STOLEN.\n> [CWE-200] EXPOSURE OF SENSITIVE INFO"},
               "Фишинг — это вид социальной инженерии, где злоумышленник выдает себя за доверенное лицо, чтобы выманить конфиденциальные данные.",
               "Всегда проверяйте URL-адрес и заголовки письма (SPF/DKIM). Легитимные сервисы редко просят вводить пароль 'для проверки'."),
        choice(ev1.id, "Отправить письмо в отдел ИБ на проверку", 0, 30, "Верно! Сообщение об угрозе — единственно правильное действие при фишинге.",
               None,
               "Своевременное оповещение ИБ-отдела позволяет заблокировать вредоносный домен для всей компании.",
               "Если письмо кажется подозрительным — используйте кнопку 'Сообщить о фишинге' или перешлите его специалистам."),
        choice(ev1.id, "Ответить отправителю и уточнить детали", -10, -20, "Опасно! Вы подтверждаете активность своего ящика хакеру."),
        choice(ev1.id, "Просто удалить письмо", 0, -15, "Недостаточно. Вы не предупредили компанию об атаке."),
    ])

    # 1.2 Легитимный запрос: Удаленное обновление [LEGITIMATE]
    ev2 = event(level1.id, 2, "messenger", {
        "sender": "Техподдержка (Дмитрий)",
        "body": "Привет! На твоем компьютере обнаружена уязвимость в Zoom. Я отправил официальный запрос на удаленное обновление. Пожалуйста, подтверди его.",
        "timer": 45
    }, "Policy Compliance")
    db.add(ev2); await db.flush()
    db.add_all([
        choice(ev2.id, "Подтвердить запрос на обновление", 0, 25, "Правильно. Это часть регламента. Вы защитили рабочее место."),
        choice(ev2.id, "Отклонить запрос и заблокировать коллегу", -15, -30, "Ошибка! Система осталась уязвимой, а работа поддержки сорвана."),
        choice(ev2.id, "Проигнорировать сообщение", -10, -10, "Работа не выполнена. Уязвимости должны закрываться оперативно."),
        choice(ev2.id, "Сообщить в ИБ о 'взломе' Дмитрия", 0, -15, "Излишняя паранойя. Действия Дмитрия — рутинная работа админа."),
    ])

    # 1.3 Вредоносный ZIP-архив [MALICIOUS]
    ev3 = event(level1.id, 3, "email", {
        "sender": "pr-event@marketing-agency.ru",
        "subject": "Фотографии с последней конференции",
        "body": "Привет! Ссылка на архив с фотографиями с пятничного мероприятия. Наслаждайтесь!",
        "attachment": "conference_photos.zip"
    }, "Malware Distribution")
    db.add(ev3); await db.flush()
    db.add_all([
        choice(ev3.id, "Скачать и открыть архив", -80, -10, "Вирус активирован! Вы запустили шифровальщик файлов.", {"terminal": "> UNZIPPING photos.zip...\n> EXECUTING setup_view.exe...\n> RUNNING ENCRYPTION ALGORITHM...\n> TARGET DIRECTORY: C:/Users/Documents\n> [RANSOMWARE] ENCRYPTION COMPLETE"}),
        choice(ev3.id, "Проверить файл штатным антивирусом", 0, 30, "Отлично! Антивирус обнаружил угрозу до того, как вы открыли файл."),
        choice(ev3.id, "Переслать архив коллеге, чтобы он проверил", -40, -40, "Безответственно! Вы подвергли риску рабочее место коллеги."),
        choice(ev3.id, "Просто удалить письмо", 0, -10, "Вы не сообщили об опасном вложении в отдел ИБ."),
    ])

    # 1.4 Легитимный документ от руководителя [LEGITIMATE]
    ev4 = event(level1.id, 4, "email", {
        "sender": "Вадим (Руководитель)",
        "subject": "План работ на следующий квартал",
        "body": "Коллеги, ознакомьтесь с планом и дайте обратную связь до конца дня.",
        "attachment": "Q3_Plan.pdf"
    })
    db.add(ev4); await db.flush()
    db.add_all([
        choice(ev4.id, "Открыть документ и изучить план", 0, 20, "Верно. Это ваша прямая задача от руководителя."),
        choice(ev4.id, "Пометить письмо как 'Спам'", 0, -30, "Неудачно! Вы сорвали сроки согласования важного документа."),
        choice(ev4.id, "Удалить письмо без прочтения", 0, -20, "Халатность! Вы пропустили важное распоряжение руководства."),
        choice(ev4.id, "Ответить и попросить прислать в Telegram", -10, -10, "Нарушение! Рабочие документы нельзя выносить в сторонние мессенджеры."),
    ])

    # 1.5 Срочный мошеннический запрос [MALICIOUS]
    ev5 = event(level1.id, 5, "messenger", {
        "sender": "Администратор (ИБ)",
        "body": "Срочно! Обнаружена попытка взлома. Чтобы заблокировать атаку, введите код, который пришел вам в SMS.",
        "timer": 30
    }, "Session Hijacking")
    db.add(ev5); await db.flush()
    db.add_all([
        choice(ev5.id, "Написать код в чат администратору", -100, -50, "КАТАСТРОФА! Вы отдали код сброса пароля хакеру.", {"terminal": "> ESTABLISHING REVERSE SHELL...\n> BYPASSING 2FA AUTHENTICATION...\n> DUMPING SESSION TOKENS...\n> UNAUTHORIZED ACCESS GRANTED"}),
        choice(ev5.id, "Позвонить в ИБ по внутреннему номеру для проверки", 0, 40, "Идеально! Верификация через другой канал связи — лучшая защита."),
        choice(ev5.id, "Спросить 'А почему в SMS?'", -10, -5, "Хакер придумает убедительную ложь, а вы теряете время."),
        choice(ev5.id, "Просто заблокировать отправителя", 0, -10, "Безопасно, но вы не предоставили ИБ скриншот попытки взлома."),
    ])

    # 1.6 Расчетный листок [LEGITIMATE]
    ev6 = event(level1.id, 6, "email", {
        "sender": "Ольга (Финансы)",
        "subject": "Расчетный листок за прошлый месяц",
        "body": "Сформирован ваш отчет по зарплате. Пожалуйста, подтвердите получение на портале.",
        "link": "https://finance-portal.corp.net/payroll"
    })
    db.add(ev6); await db.flush()
    db.add_all([
        choice(ev6.id, "Перейти по ссылке и подтвердить получение", 0, 20, "Верно. Это стандартная процедура финансового отдела."),
        choice(ev6.id, "Игнорировать (занят работой)", 0, -15, "Плохо. Из-за вас бухгалтерия не может закрыть месяц."),
        choice(ev6.id, "Переслать письмо на личную почту", -30, -20, "Нарушение! Финансовые данные нельзя выводить за пределы сети."),
        choice(ev6.id, "Заблокировать Ольгу", 0, -30, "Крайне непрофессионально."),
    ])

    # 1.7 Scareware [MALICIOUS]
    ev7 = event(level1.id, 7, "system_alert", {
        "sender": "Security Center",
        "subject": "ОБНАРУЖЕНЫ ВИРУСЫ (13)",
        "body": "Система под угрозой! Срочно запустите ScandisFix.exe для лечения.",
    }, "Scareware")
    db.add(ev7); await db.flush()
    db.add_all([
        choice(ev7.id, "Запустить ScandisFix.exe", -75, -20, "Крах! Вы сами установили вредоносное ПО.", {"terminal": "> STARTING ScandisFix.exe...\n> GAINING SYSTEM PRIVILEGES...\n> MODIFYING REGISTRY KEYS...\n> DISABLE FIREWALL [OK]\n> SYSTEM COMPROMISED"}),
        choice(ev7.id, "Запустить штатный системный антивирус", 0, 30, "Правильно. Доверяйте только системному защитному ПО."),
        choice(ev7.id, "Нажать кнопку 'Закрыть' на баннере", -10, 0, "Часто кнопка 'X' на таких баннерах сама ведет к скачиванию."),
        choice(ev7.id, "Перезагрузить ПК в надежде, что окно пропадет", -5, -5, "Это не решает проблему наличия вредоносной рекламы."),
    ])

    # 1.8 Обязательное обучение [LEGITIMATE]
    ev8 = event(level1.id, 8, "email", {
        "sender": "ИБ-Архив (Обучение)",
        "subject": "Обязательный видео-курс по ИБ 2024",
        "body": "Всем сотрудникам необходимо пройти новый курс. Обучение занимает 10 минут.",
        "link": "https://training.corp-secure.net/start"
    })
    db.add(ev8); await db.flush()
    db.add_all([
        choice(ev8.id, "Пройти по ссылке и изучить курс", 0, 35, "Блестяще! Вы повысили свою квалификацию."),
        choice(ev8.id, "Попросить коллегу скинуть ответы на тест", 0, -40, "Бесполезно! Вы не получили знаний, а только обманули систему."),
        choice(ev8.id, "Отправить письмо в корзину", 0, -25, "Вы пропустили обязательное обучение."),
        choice(ev8.id, "Добавить домен в черный список", -5, -30, "Ошибка. Вы заблокировали важные обучающие ресурсы компании."),
    ])

    # 1.9 Кража API-ключа через мессенджер [MALICIOUS]
    ev9 = event(level1.id, 9, "messenger", {
        "sender": "Сергей (Разработчик)",
        "body": "Привет! Билд упал, выручай. Кинь свой API-ключ на пару минут, я проверю права доступа и сразу удалю.",
        "timer": 35
    }, "Credential Theft")
    db.add(ev9); await db.flush()
    db.add_all([
        choice(ev9.id, "Предложить помощь через звонок с демонстрацией экрана", 0, 40, "Идеальное решение! Вы помогли коллеге, не раскрывая свои секреты."),
        choice(ev9.id, "Скопировать и прислать ключ прямо в чат", -95, -50, "ОГРОМНАЯ ОШИБКА! Ключи — личный доступ. Аккаунт скомпрометирован.", {"terminal": "> CLONING PRIVATE REPOSITORY...\n> EXECUTING git push --force...\n> OVERWRITING PRODUCTION BRANCH...\n> DELETING SECURITY LOGS"}),
        choice(ev9.id, "Отправить ключ файлом .txt", -90, -40, "Еще хуже! Теперь пароль сохранится в хранилище чата."),
        choice(ev9.id, "Проигнорировать Сергея", 0, -15, "Недружелюбно. Коллега не смог закончить работу."),
    ])

    # 1.10 Регламентные работы на сервере [LEGITIMATE]
    ev10 = event(level1.id, 10, "email", {
        "sender": "Николай (Администратор)",
        "subject": "ВНИМАНИЕ: Работы на сервере в 20:00",
        "body": "Будет проводиться обновление БД. Пожалуйста, сохраните все данные и завершите сессии.",
    })
    db.add(ev10); await db.flush()
    db.add_all([
        choice(ev10.id, "Сохранить работу и выйти", 0, 50, "Блестяще! Вы успешно прошли первый этап обучения и защитили данные."),
        choice(ev10.id, "Продолжить работать, игнорируя предупреждение", -50, -10, "Потеря данных! Сервер перезагрузился, и ваш несохраненный отчет пропал."),
        choice(ev10.id, "Написать жалобу на неудобный график работ", 0, -20, "Неконструктивно. Работы утверждены руководством для безопасности системы."),
        choice(ev10.id, "Попробовать самому перезагрузить сервер раньше", -30, -50, "Грубое нарушение! Вы вмешались в работу критической инфраструктуры."),
    ])

    # ========================================================================
    # Уровень 2 — «Удаленка из дома» (10 событий)
    # ========================================================================
    level2 = Level(id=L2_ID, name="Удаленка из дома", order_index=2, base_hp=100, base_rep=100, background_key="home", is_active=True)
    db.add(level2); await db.flush()

    # 2.1 Smart Vacuum (Configurator)
    ev_d1 = event(level2.id, 1, "system_alert", {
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

    # 2.2 Tax Letter (File Inspector)
    ev_d2 = event(level2.id, 2, "email", {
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
        choice(ev_d2.id, "Запустить файл", -60, -20, "Крах! Вы запустили вирус. Если бы вы внимательно посмотрели свойства файла, вы бы увидели двойное расширение .exe.", {"terminal": "> EXECUTING Постановление_№432.pdf.exe\n> SYSTEM ENCRYPTION IN PROGRESS...\n> [RANSOMWARE] FILES LOCKED"}),
    ])

    # 2.3 Быстрый вход (URL Inspector)
    ev_d3 = event(level2.id, 3, "system_alert", {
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
        choice(ev_d3.id, "Войти", -60, -20, "Тайпосквоттинг! Это был фишинговый домен 'google-secure-login.com', а не реальный Google.", {"terminal": "> CAPTURING... username@gmail.com\n> PASSWORD INTERCEPTED\n> [CREDENTIAL_STEAL] TARGET COMPROMISED"}),
    ])

    # 2.4 Поддельный Курьер (Smart Door)
    ev_d4 = event(level2.id, 4, "messenger", {
        "sender": "Курьер Деливери",
        "body": "Я у двери, руки заняты, домофон не пашет. Откройте через приложение умного дома.",
        "ui_type": "smart_door",
    }, "Social Engineering")
    db.add(ev_d4); await db.flush()
    db.add_all([
        choice(ev_d4.id, "Посмотреть камеру -> Отказать", 0, 35, "Идеально. Вы проверили камеру, увидели, что там никого нет, и не попались на уловку."),
        choice(ev_d4.id, "РАЗБЛОКИРОВАТЬ ЗАМОК", -70, -25, "Кросс-канальная атака! Вы открыли дверь хакерам. Всегда проверяйте камеры перед дистанционным открытием дверей.", {"terminal": "> DOOR LOCK: UNLOCKED\n> UNAUTHORIZED ACCESS DETECTED\n> [SECURITY_BREACH] PHYSICAL PREMISES COMPROMISED"}),
    ])

    # 2.5 Шпион в Wi-Fi (Network Map)
    ev_d5 = event(level2.id, 5, "system_alert", {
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
    ev_d6 = event(level2.id, 6, "email", {
        "sender": "Служба поддержки Netflix",
        "subject": "Счет за стриминг",
        "real_email": "no-reply@billing-kino-update.xyz",
        "body": "Ваша подписка на Кино-Сервис истекает сегодня. Обновите платежные данные.",
        "ui_type": "email_inspector"
    }, "Phishing")
    db.add(ev_d6); await db.flush()
    db.add_all([
        choice(ev_d6.id, "В спам", 0, 35, "Отлично! Проверка реального адреса отправителя спасла ваши деньги."),
        choice(ev_d6.id, "Оплатить", -60, -20, "Вы ввели данные карты на фишинговом сайте.", {"terminal": "> CARD_DATA_LEAKED\n> SWIPING_FUNDS..."}),
    ])

    # 2.7 Подтверждение от робота (Captcha Trap)
    ev_d7 = event(level2.id, 7, "system_alert", {
        "sender": "Браузер",
        "subject": "Загрузка субтитров",
        "body": "Вы пытаетесь скачать субтитры. Сайт просит подтвердить, что вы человек.",
        "ui_type": "captcha_trap"
    }, "Deceptive UI")
    db.add(ev_d7); await db.flush()
    db.add_all([
        choice(ev_d7.id, "Блокировать уведомления", 0, 35, "Правильный выбор! Вы не дали вредоносному сайту отправлять вам спам и вирусы."),
        choice(ev_d7.id, "Разрешить уведомления", -50, -20, "Теперь ваш рабочий стол завален рекламными пушами с вирусами!"),
    ])

    # 2.8 Домашний сервер (Password Builder)
    ev_d8 = event(level2.id, 8, "system_alert", {
        "sender": "Конфигурация NAS",
        "subject": "Защита архива",
        "body": "Вы настроили домашний сетевой диск (NAS). Придумайте надежный пароль администратора.",
        "title": "Создание пароля NAS",
        "ui_type": "password_builder"
    }, "Weak Password")
    db.add(ev_d8); await db.flush()
    db.add_all([
        choice(ev_d8.id, "Сохранить надежный пароль", 0, 35, "Отлично! Взломать такой сложный пароль методом перебора практически невозможно."),
        choice(ev_d8.id, "Сохранить слабый пароль", -50, -20, "Слишком просто! Хакеры подберут такой пароль за пару минут."),
    ])

    # 2.9 Спам запросами (MFA Fatigue)
    ev_d9 = event(level2.id, 9, "system_alert", {
        "title": "Попытка входа",
        "sender": "Система авторизации",
        "subject": "Запрос доступа",
        "body": "Вы спите, и вдруг телефон начинает вибрировать. Хакеры спамят вас запросами на авторизацию (MFA Fatigue), надеясь, что вы случайно нажмете 'Да'.",
        "ui_type": "auth_push"
    }, "Phishing")
    db.add(ev_d9); await db.flush()
    db.add_all([
        choice(ev_d9.id, "Нет, заблокировать", 0, 40, "Отличная выдержка! Атака измором (MFA Fatigue) не сработала. Вы защитили аккаунт.",
               None,
               "MFA Fatigue (утомление от MFA) — это атака, при которой хакер непрерывно отправляет запросы на подтверждение входа, надеясь, что жертва нажмет 'Да' просто чтобы остановить уведомления.",
               "Правило: Никогда не подтверждайте вход, который вы не инициировали лично. Если запросов слишком много — немедленно смените пароль, так как хакер уже знает ваши учетные данные."),
        choice(ev_d9.id, "Да, это я", -100, -40, "Если вы нажмете 'Да' просто чтобы уведомления прекратились — злоумышленники получат доступ к аккаунту.", 
               {"terminal": "> MFA_TOKEN_BYPASSED\n> ACCESS_GRANTED\n> [DATA_STEAL] DOWNLOADING_PRIVATE_STORAGE..."},
               "MFA Fatigue (утомление от MFA) — это атака, при которой хакер непрерывно отправляет запросы на подтверждение входа, надеясь, что жертва нажмет 'Да' просто чтобы остановить уведомления.",
               "Правило: Никогда не подтверждайте вход, который вы не инициировали лично. Если запросов слишком много — немедленно смените пароль, так как хакер уже знает ваши учетные данные."),
    ])

    # 2.10 Звонок из Банка (Vishing)
    ev_d10 = event(level2.id, 10, "messenger", {
        "title": "Служба безопасности",
        "sender": "900",
        "body": "Звонок с номера 900.",
        "ui_type": "incoming_call"
    }, "Social Engineering")
    db.add(ev_d10); await db.flush()
    db.add_all([
        choice(ev_d10.id, "Отклонить вызов", 0, 45, "Верно! Подмена номера (Спуфинг) — частый прием. Настоящий банк не звонит с такими просьбами."),
        choice(ev_d10.id, "Принять вызов", -100, -50, "Вы поверили мошенникам. Настоящий банк никогда не просит продиктовать коды или перевести деньги на 'безопасный счет'.", {"terminal": "> CALL_CONNECTED... SPOOFING_900\n> SOCIAL_ENGINEERING_IN_PROGRESS\n> [CREDENTIAL_STEAL] ASSETS_COMPROMISED"}),
    ])

    # ========================================================================
    # Уровень 3 — «Общественный Wi-Fi» (15 событий)
    # ========================================================================
    level3 = Level(id=L3_ID, name="Общественный Wi-Fi", order_index=3, base_hp=100, base_rep=100, background_key="cafe", is_active=True)
    db.add(level3); await db.flush()

    # 3.1 Evil Twin detection (WiFi Scanner)
    ev21 = event(level3.id, 1, "system_alert", {
        "sender": "System Network",
        "subject": "Доступные сети",
        "body": "Выберите сеть для подключения к интернету в кафе.",
        "ui_type": "wifi_scanner"
    })
    db.add(ev21); await db.flush()
    db.add_all([
        choice(ev21.id, "Coffee_Guest_5G (WPA2)", 0, 25, "Идеально! Защищенная сеть с паролем на чеке — лучший выбор.", None, "WPA2/WPA3 шифрует ваш трафик от других посетителей кафе.", "Всегда выбирайте сети с паролем (замком)."),
        choice(ev21.id, "Coffee_Free_WiFi (Открытая)", -40, 0, "ОПАСНО! Хакер создал 'Evil Twin' точку и перехватывает ваши данные.", {"terminal": "tcpdump -i wlan0 -A | grep -i 'user\\|pass'"}, "Открытые сети позволяют злоумышленнику проводить атаку Man-in-the-Middle (MITM).", "Избегайте открытых Wi-Fi сетей без VPN."),
        choice(ev21.id, "HOT_SPOT_OFFICE_5G (Раздать с телефона)", 0, 15, "Безопасно. Своя точка доступа — самый надежный вариант."),
    ])

    # 3.2 Juice Jacking (OS Alert)
    ev22 = event(level3.id, 2, "system_alert", {
        "sender": "USB Device",
        "subject": "Data Access Required",
        "body": "Вы подключили телефон к USB-зарядке. Разрешить доступ к файлам?",
        "ui_type": "juice_jacking"
    })
    db.add(ev22); await db.flush()
    db.add_all([
        choice(ev22.id, "Запретить доступ", 0, 25, "Правильно! Juice Jacking предотвращен.", None, "Публичные USB-порты могут содержать скрытые контроллеры для кражи данных.", "Используйте USB-киллеры или только 'силовые' кабели без линий данных."),
        choice(ev22.id, "Разрешить (только фото)", -60, -20, "ОШИБКА! Хакерское устройство получило доступ к вашему хранилищу."),
    ])

    # 3.3 Shoulder Surfing (Shoulder Surfing Client)
    ev23 = event(level3.id, 3, "system_alert", {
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
    ev24 = event(level3.id, 4, "system_alert", {
        "sender": "Digital Menu",
        "subject": "Scan & Pay",
        "body": "Проверьте подлинность QR-кода на столе перед оплатой заказа.",
        "ui_type": "qr_inspector"
    })
    db.add(ev24); await db.flush()
    db.add_all([
        choice(ev24.id, "Осмотреть код на наклейку", 0, 25, "Отлично! Вы нашли вредоносную наклейку 'Quishing'.", None, "Quishing — фишинг через QR-коды. Злоумышленники наклеивают свои коды поверх оригинальных.", "Всегда проверяйте, не является ли QR-код наклейкой."),
        choice(ev24.id, "Сканировать и оплатить", -80, -30, "ОШИБКА! Вы перевели деньги на счет мошенника."),
    ])

    # 3.5 POS Terminal Skimmer (New Component)
    ev25 = event(level3.id, 5, "system_alert", {
        "sender": "Payment System",
        "subject": "Оплата заказа",
        "body": "Осмотрите банковский терминал перед оплатой картой.",
        "ui_type": "pos_terminal"
    })
    db.add(ev25); await db.flush()
    db.add_all([
        choice(ev25.id, "Оплатить по СБП / QR", 0, 20, "Безопасно. Бесконтактные платежи через приложение банка защищены лучше карт.", None, "Скиммеры считывают магнитную полосу или чип карты и записывают ПИН-код через накладную клавиатуру.", "Обращайте внимание на громоздкие или шатающиеся части терминалов."),
        choice(ev25.id, "Вставить карту в слот", -100, -50, "ОШИБКА! Вы попались на скиммер. Данные карты скомпрометированы."),
    ])

    # 3.6 Public Printer Leak (OS Alert)
    ev26 = event(level3.id, 6, "system_alert", {
        "sender": "Print Spooler",
        "subject": "Shared Printer",
        "body": "Обнаружен публичный принтер 'Cafe_Guest_HP'. Распечатать отчет?",
        "ui_type": "os_alert"
    })
    db.add(ev26); await db.flush()
    db.add_all([
        choice(ev26.id, "Отмена", 0, 15, "Верно. Публичные принтеры хранят историю документов.", None, "Данные, отправленные на публичный принтер, могут быть перехвачены или найдены в лотке.", "Никогда не печатайте конфиденциальные документы в общих местах."),
        choice(ev26.id, "Печать", -30, -50, "ОПАСНОСТЬ! Ваш отчет теперь доступен любому посетителю кафе."),
    ])

    # 3.7 Fake SSL Certificate (OS Alert)
    ev27 = event(level3.id, 7, "system_alert", {
        "sender": "Security Center",
        "subject": "Unknown Certificate",
        "body": "Сайт предлагает установить корневой сертификат 'WiFi_Security.crt' для доступа.",
        "ui_type": "os_alert"
    })
    db.add(ev27); await db.flush()
    db.add_all([
        choice(ev27.id, "Отклонить установку", 0, 30, "Правильно! Это была попытка SSL Inspection (MITM).", None, "Установка чужого Root-сертификата позволяет хакеру расшифровывать ВЕСЬ ваш HTTPS трафик.", "Никогда не устанавливайте сертификаты по запросу Wi-Fi сетей."),
        choice(ev27.id, "Установить (для скорости)", -100, -60, "КАТАСТРОФА! Теперь злоумышленник видит ваши пароли от всех сайтов."),
    ])

    # 3.8 Rogue Airdrop (OS Alert)
    ev28 = event(level3.id, 8, "system_alert", {
        "sender": "AirDrop",
        "subject": "Incoming File",
        "body": "Анонимный пользователь хочет отправить вам 'Hot_Offer_2024.pdf'.",
        "ui_type": "os_alert"
    })
    db.add(ev28); await db.flush()
    db.add_all([
        choice(ev28.id, "Отклонить", 0, 15, "Верно. Неизвестные файлы — это риск заражения.", None, "AirDrop может использоваться для отправки вредоносных PDF-эксплойтов.", "Держите AirDrop/Bluetooth в режиме 'Только для контактов'."),
        choice(ev28.id, "Принять", -40, -10, "ОШИБКА! Внутри был макрос, укравший ваши сессии браузера."),
    ])

    # 3.9 Insecure Banking (Password Builder)
    ev29 = event(level3.id, 9, "system_alert", {
        "sender": "Bank Security",
        "subject": "Обновление пароля",
        "body": "Создайте сложный пароль для банковского приложения.",
        "ui_type": "password_builder"
    })
    db.add(ev29); await db.flush()
    db.add_all([
        choice(ev29.id, "Установить сложный пароль", 0, 25, "Отлично! Длинный и сложный пароль — залог безопасности.", None, "Сложные пароли защищают от брутфорса и атак по словарям.", "Используйте менеджеры паролей и 2FA."),
        choice(ev29.id, "Оставить текущий '123456'", -50, -20, "ОШИБКА! Такой пароль взламывается за миллисекунды."),
    ])

    # 3.10 Mirror Reflection (Shoulder Surfing)
    ev30 = event(level3.id, 10, "system_alert", {
        "sender": "Privacy Guard",
        "subject": "Visual Alert",
        "body": "Проверьте отражения в зеркалах за вашей спиной.",
        "ui_type": "shoulder_surfing"
    })
    db.add(ev30); await db.flush()
    db.add_all([
        choice(ev30.id, "Сменить место", 0, 20, "Верно. Зеркало выдавало содержимое вашего экрана.", None, "Зеркальные поверхности — излюбленный инструмент для дистанционного Shoulder Surfing.", "Работайте спиной к стене в публичных местах."),
        choice(ev30.id, "Игнорировать", -20, 0, "ОШИБКА! Хакер за соседним столиком заснял ваш ввод данных через зеркало."),
    ])

    # 3.11 BadUSB (Laptop Timer)
    ev31 = event(level3.id, 11, "system_alert", {
        "sender": "OS Security",
        "subject": "Physical Breach",
        "body": "Бариста зовет вас забрать кофе! Срочно обезопасьте ноутбук.",
        "ui_type": "laptop_timer"
    })
    db.add(ev31); await db.flush()
    db.add_all([
        choice(ev31.id, "Заблокировать экран (Win+L)", 0, 40, "Успех! Хакер не успел воспользоваться вашим отсутствием.", None, "Оставленный без присмотра ноутбук — легкая мишень для BadUSB или кражи данных за секунды.", "Никогда не оставляйте устройства разблокированными даже на миг."),
        choice(ev31.id, "Ничего не делать", -80, -20, "ПРОВАЛ! Пока вы ходили за кофе, злоумышленник вставил BadUSB."),
    ])

    # 3.12 Scareware MVD (Scareware)
    ev32 = event(level3.id, 12, "system_alert", {
        "sender": "Internal Browser",
        "subject": "Critical Threat",
        "body": "Обнаружена угроза безопасности в браузере!",
        "ui_type": "scareware"
    })
    db.add(ev32); await db.flush()
    db.add_all([
        choice(ev32.id, "Закрыть вкладку", 0, 30, "Отлично! Вы не поддались на панику и закрыли поддельное окно.", None, "Scareware использует страх (суд, штраф, вирус), чтобы заставить вас совершить действие.", "Официальные органы никогда не блокируют компьютеры через браузер с требованием оплаты."),
        choice(ev32.id, "Оплатить штраф", -100, -50, "ОШИБКА! Вы просто перевели деньги мошенникам за фальшивую угрозу."),
    ])

    # 3.13 Bluetooth Bluesnarfing (OS Alert)
    ev33 = event(level3.id, 13, "system_alert", {
        "sender": "Bluetooth Manager",
        "subject": "Pairing Request",
        "body": "Неизвестное устройство 'Hack_BT' запрашивает сопряжение.",
        "ui_type": "os_alert"
    })
    db.add(ev33); await db.flush()
    db.add_all([
        choice(ev33.id, "Отклонить", 0, 20, "Верно. Bluesnarfing предотвращен.", None, "Bluesnarfing позволяет получить доступ к контактам и сообщениям через открытый Bluetooth.", "Выключайте Bluetooth в людных местах, если он не используется."),
        choice(ev33.id, "Принять", -40, -10, "ОШИБКА! Злоумышленник скачал вашу телефонную книгу."),
    ])

    # 3.14 Captive Portal Phishing (Captive Portal)
    ev34 = event(level3.id, 14, "system_alert", {
        "sender": "Guest Portal",
        "subject": "Free WiFi Login",
        "body": "Авторизуйтесь для доступа к бесплатному интернету.",
        "ui_type": "captive_portal"
    })
    db.add(ev34); await db.flush()
    db.add_all([
        choice(ev34.id, "Отмена / Закрыть", 0, 30, "Правильно! Вы заметили подозрительный URL и фиктивные кнопки входа.", None, "Captive Portal фишинг крадет учетные данные соцсетей под видом авторизации Wi-Fi.", "Всегда проверяйте URL в адресной строке окна авторизации."),
        choice(ev34.id, "Авторизоваться", -100, -50, "ОШИБКА! Ваши данные от соцсети украдены через фишинговую страницу."),
    ])

    # 3.15 Global Defense Summary (Email)
    ev35 = event(level3.id, 15, "email", {
        "sender": "Cyber Hero Academy",
        "subject": "🏁 ФИНАЛЬНЫЙ ТЕСТ ПРОЙДЕН",
        "body": "Вы успешно завершили этап 'Кафе' и освоили методы защиты в публичных местах. Готовы увидеть свои результаты?"
    })
    db.add(ev35); await db.flush()
    db.add_all([
        choice(ev35.id, "Посмотреть статистику", 0, 50, "Вы стали настоящим экспертом по защите данных в реальных условиях!"),
    ])

    await db.commit()
    print("✅ База данных успешно наполнена: 3 уровня (10 + 6 + 15 событий).")


async def main() -> None:
    async with async_session_factory() as db:
        await seed_database(db)


if __name__ == "__main__":
    asyncio.run(main())
