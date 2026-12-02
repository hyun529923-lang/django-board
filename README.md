# 간단 게시판 (Django)

Django로 만든 아주 간단한 게시판입니다.

- 회원가입 · 로그인 · 로그아웃
- 글쓰기 (제목, 본문) — 로그인한 회원만
- 게시글 목록 (10개씩 쪽 나눔) · 게시글 보기 — 누구나

| 항목 | 버전 |
|---|---|
| Python | 3.14 |
| Django | 6.1.3 |
| DB | SQLite (MySQL로 바꿀 준비 되어 있음) |
| 화면 | Bootstrap 5.3 (CDN) |

## 폴더 구조

```
project4/
├── config/              프로젝트 설정 (settings.py, urls.py)
├── accounts/            회원가입 앱
│   └── templates/accounts/signup.html
├── board/               게시판 앱
│   ├── models.py        Post(제목, 본문, 작성자, 작성일)
│   ├── views.py         목록 · 상세 · 글쓰기
│   ├── forms.py         글쓰기 폼
│   ├── tests.py         자동 테스트 6개
│   └── templates/board/ post_list · post_detail · post_form
├── templates/           공통 화면 (base.html, registration/login.html)
├── manage.py
└── requirements.txt     필요한 패키지 목록
```

## 처음 실행하기 (Windows)

```powershell
cd C:\Claud_work\Python\project4
py -3.14 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

브라우저에서 http://127.0.0.1:8000 을 엽니다. 끝낼 때는 터미널에서 `Ctrl+C`.

관리자 화면(/admin)을 쓰려면 한 번만:

```powershell
python manage.py createsuperuser
```

## 주소

| 주소 | 화면 |
|---|---|
| `/` | 게시글 목록 |
| `/post/<번호>/` | 게시글 보기 |
| `/post/new/` | 글쓰기 (로그인 필요) |
| `/accounts/signup/` | 회원가입 |
| `/accounts/login/` | 로그인 |
| `/admin/` | 관리자 |

## 테스트

```powershell
python manage.py test
```

## MySQL로 바꾸기

1. MySQL에 접속해서 DB와 전용 계정을 만든다 (`mysql -u root -p`)

   ```sql
   CREATE DATABASE board_db CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
   CREATE USER 'board_user'@'localhost' IDENTIFIED BY '여기에_비밀번호';
   GRANT ALL PRIVILEGES ON board_db.* TO 'board_user'@'localhost';
   ```

2. `config/settings.py` 에서 SQLite 설정을 주석 처리하고, 아래 MySQL 설정의 주석을 푼다.
3. 비밀번호는 코드에 쓰지 않고 환경 변수로 넣는다

   ```powershell
   $env:MYSQL_PASSWORD = "여기에_비밀번호"
   python manage.py migrate
   python manage.py runserver
   ```

MySQL 드라이버 `mysqlclient` 는 `requirements.txt` 에 들어 있다.

## 주의

- `SECRET_KEY` 는 개발용 기본값이 들어 있다. 실제로 배포할 때는 환경 변수 `DJANGO_SECRET_KEY` 로 새 키를 넣는다.
- `.venv/` 와 `db.sqlite3` 는 Git에 올리지 않는다 (`.gitignore`).
