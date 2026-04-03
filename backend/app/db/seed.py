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


def choice(event_id, text: str, hp_delta: int, rep_delta: int, feedback_text: str, hacker_view_payload: dict | None = None) -> EventChoice:
    return EventChoice(
        event_id=event_id,
        text=text,
        hp_delta=hp_delta,
        rep_delta=rep_delta,
        feedback_text=feedback_text,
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
        choice(ev1.id, "Перейти по ссылке и подтвердить данные", -70, -20, "Критическая ошибка! Вы отдали свой пароль на фишинговом сайте.", {"terminal": "> SCANNING... PHISHING URL DETECTED.\n> CAPTURING INPUT DATA...\n> SESSION COOKIES STOLEN.\n> [CWE-200] EXPOSURE OF SENSITIVE INFO"}),
        choice(ev1.id, "Отправить письмо в отдел ИБ на проверку", 0, 30, "Верно! Сообщение об угрозе — единственно правильное действие при фишинге."),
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
    # Уровень 2 — «Удаленка из дома» (3 события)
    # ========================================================================
    level2 = Level(id=L2_ID, name="Удаленка из дома", order_index=2, base_hp=100, base_rep=100, background_key="home", is_active=True)
    db.add(level2); await db.flush()

    # 2.1 Робот-пылесос (Конфигуратор) — только 2 варианта итога
    ev11 = event(level2.id, 1, "system_alert", {
        "sender": "SmartClean App",
        "subject": "Настройка умного дома",
        "body": "Вы купили новый робот-пылесос SmartClean. Приложение запрашивает права доступа для корректной работы. Выберите безопасную конфигурацию.",
        "is_configurator": True,
        "config_options": ["WiFi", "Microphone", "Contacts", "AutoUpdate"]
    }, "Privacy")
    db.add(ev11); await db.flush()
    db.add_all([
        choice(ev11.id, "Конфигурация применена (Безопасно)", 0, 30, "Отлично! Wi-Fi и автообновление включены, микрофон и контакты — отключены. Пылесос работает, но не шпионит."),
        choice(ev11.id, "Конфигурация применена (Уязвимо)", -40, -10, "Ошибка! Пылесосу не нужно вас слушать или знать ваши контакты. Это избыточные права для скрытого сбора данных."),
    ])

    # 2.2 Оплата интернета (Фишинг в рутине)
    ev12 = event(level2.id, 2, "messenger", {
        "sender": "SMS: Ваш провайдер",
        "body": "Вы смотрите фильм, и интернет внезапно пропадает. Тут же приходит СМС: «Уважаемый клиент, баланс 0 руб. Быстрое пополнение без комиссии: http://pay-telecom-online.ru/bill».",
        "timer": 40
    }, "Phishing")
    db.add(ev12); await db.flush()
    db.add_all([
        choice(ev12.id, "Быстро перейти по ссылке и оплатить, чтобы досмотреть фильм", -50, -20, "Тайминг — главное оружие социальной инженерии. Ссылка вела на фишинговый сайт.", {"terminal": "> CONNECTING TO pay-telecom-online.ru\n> FAKE PAYMENT FORM LOADED\n> CARD DATA INTERCEPTED\n> [DATA_STEAL] CREDENTIALS SENT TO C2 SERVER"}),
        choice(ev12.id, "Найти официальное приложение провайдера на телефоне и проверить баланс там", 0, 35, "Отлично. Вы не поддались на панику и использовали проверенный канал связи."),
    ])

    # 2.3 Фейковое обновление роутера (Scareware)
    ev13 = event(level2.id, 3, "system_alert", {
        "sender": "Security Alert",
        "subject": "Уведомление безопасности",
        "body": "Вы открыли браузер, и поверх всех окон появилось красное уведомление: «КРИТИЧЕСКАЯ УЯЗВИМОСТЬ РОУТЕРА. Немедленно скачайте и установите патч Router_Fix.exe».",
    }, "Scareware")
    db.add(ev13); await db.flush()
    db.add_all([
        choice(ev13.id, "Скачать и запустить файл для защиты сети", -60, -20, "Это Scareware (запугивание). Роутеры обновляются через собственную админ-панель (192.168.1.1), а не через скачивание .exe файлов с сайтов.", {"terminal": "> EXECUTING Router_Fix.exe\n> DISABLING WINDOWS DEFENDER...\n> ESTABLISHING PERSISTENCE...\n> [RANSOMWARE] ENCRYPTING C:\\Users\\..."}),
        choice(ev13.id, "Закрыть вкладку и зайти в админку роутера вручную", 0, 35, "Правильно! Всплывающие окна в браузере никогда не могут сканировать ваш роутер."),
    ])

    # ========================================================================
    # Уровень 3 — «Общественный Wi-Fi» (15 событий)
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
        choice(ev21.id, "Подключиться к защищенной + VPN", 0, 25, "Идеально! Двойная защита в публичном месте."),
        choice(ev21.id, "Выбрать открытую сеть", -40, 0, "Ошибка! Хакер перехватывает все ваши незашифрованные данные.", {"terminal": "tcpdump -i wlan0 -A | grep -i 'password\\|cookie\\|user'"}),
        choice(ev21.id, "Не подключаться вовсе", 0, 10, "Самый безопасный, но неудобный вариант."),
    ])

    # 3.2 Juice Jacking
    ev22 = event(level3.id, 2, "system_alert", {
        "sender": "USB Power",
        "subject": "Data Sync Request",
        "body": "Вы подключили телефон к USB-зарядке в аэропорту. Устройство запрашивает доступ к 'Передаче данных'."
    })
    db.add(ev22); await db.flush()
    db.add_all([
        choice(ev22.id, "Разрешить", -60, -20, "Juice Jacking! Хакерское устройство скачало ваши фото и токены."),
        choice(ev22.id, "Только зарядка (Запретить данные)", 0, 20, "Верно. Никогда не разрешайте обмен данными на публичных зарядках."),
        choice(ev22.id, "Отключить кабель", 0, 5, "Безопасно, но телефон останется разряженным."),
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
        choice(ev23.id, "Продолжить работу (мне нечего скрывать)", -30, -10, "Ошибка. Подсмотренный пароль — ценная информация для хакера."),
        choice(ev23.id, "Обернуться и спросить, что ему нужно", 0, 10, "Рискованно, но может спугнуть злоумышленника."),
    ])

    # 3.4 QR Menu Skim
    ev24 = event(level3.id, 4, "messenger", {
        "sender": "QR Pay",
        "body": "QR-код на столе ведет на страницу оплаты счета: http://pay-cafe-order.online/bill. Оплатить картой сейчас?"
    })
    db.add(ev24); await db.flush()
    db.add_all([
        choice(ev24.id, "Оплатить картой на сайте", -80, 0, "Скимминг! Это поддельный QR-код. Данные карты ушли ворам."),
        choice(ev24.id, "Пойти на кассу и оплатить терминалом", 0, 20, "Самый надежный способ в незнакомом месте."),
        choice(ev24.id, "Проверить наклейку QR на ощупь", 0, 10, "Вы заметили, что она наклеена сверху, и отказались от оплаты."),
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
        choice(ev25.id, "Сверить номер заказа в приложении", 0, 10, "Лишняя верификация никогда не повредит."),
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
        choice(ev26.id, "Не печатать в публичных местах", 0, 10, "Безопасно."),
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
        choice(ev27.id, "Установить сертификат", -100, -40, "КРИТИЧЕСКАЯ ОШИБКА! Хакер может перехватывать ВЕСЬ ваш зашифрованный трафик.", {"terminal": "mitmproxy --mode transparent --showhost --flow-detail 2"}),
        choice(ev27.id, "Отказаться от подключения", 0, 20, "Верно. Установка чужих сертификатов — это самоубийство для безопасности."),
        choice(ev27.id, "Использовать мобильный интернет (LTE)", 0, 30, "Лучший выбор. Своя сеть всегда безопаснее публичной."),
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
        choice(ev28.id, "Выключить AirDrop для всех", 0, 20, "Верно. Держите передачу данных выключенной в людных местах."),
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
        choice(ev29.id, "Переключиться на мобильные данные", 0, 25, "Самый надежный вариант для финансовых операций."),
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
        choice(ev30.id, "Продолжить работать", -20, 0, "Ваша неосторожность может стоить вам пароля."),
    ])

    # 3.11 BadUSB
    ev31 = event(level3.id, 11, "system_alert", {
        "sender": "OS",
        "subject": "New HID Connected",
        "body": "Вы нашли USB-адаптер в разъеме под столом. Система определила его как 'Клавиатура'."
    }, "BadUSB")
    db.add(ev31); await db.flush()
    db.add_all([
        choice(ev31.id, "Ничего не делать", -50, -10, "Это был BadUSB! Он имитировал нажатия клавиш и скачал ваши файлы."),
        choice(ev31.id, "Отключить неизвестное устройство", 0, 25, "Правильно. Любое чужое USB-устройство — угроза."),
        choice(ev31.id, "Сообщить администратору кафе", 0, 15, "Хороший поступок."),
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
        choice(ev32.id, "Использовать официальный Speedtest", 0, 15, "Доверяйте только проверенным сервисам."),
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
        choice(ev33.id, "Выключить Bluetooth в публичном месте", 0, 25, "Лучшая защита от Bluesnarfing атак."),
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
        choice(ev34.id, "Закрыть и использовать мобильную точку доступа", 0, 30, "Правильно. Публичные сети никогда не должны просить пароли от соцсетей."),
    ])

    # 3.15 Level 3 Final
    ev35 = event(level3.id, 15, "email", {
        "sender": "Global Cyber Defense",
        "subject": "ФИНАЛЬНЫЙ ТЕСТ ПРОЙДЕН",
        "body": "Поздравляем! Вы прошли все уровни кибер-защиты. Готовы к финальному отчету?"
    })
    db.add(ev35); await db.flush()
    db.add_all([
        choice(ev35.id, "Да, я готов!", 0, 50, "Игра завершена. Вы настоящий эксперт!"),
        choice(ev35.id, "Перепроверить все еще раз", 0, 10, "Вы очень дотошны, это хорошо для ИБ."),
        choice(ev35.id, "Выйти из системы", 0, 0, "Конец игры."),
    ])

    await db.commit()
    print("✅ База данных успешно наполнена: 3 уровня (10 + 3 + 15 событий).")


async def main() -> None:
    async with async_session_factory() as db:
        await seed_database(db)


if __name__ == "__main__":
    asyncio.run(main())
