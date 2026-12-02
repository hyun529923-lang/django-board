# 간단 게시판 (Django)

Django로 만든 아주 간단한 게시판입니다.

- 회원가입 · 로그인 · 로그아웃
- 글쓰기 (제목, 본문) — 로그인한 회원만
- 게시글 목록 (10개씩 쪽 나눔) · 게시글 보기 — 누구나

| 항목 | 버전 |
|---|---|
| Python | 3.14 |
| Django | 6.1.3 |
| DB | **MySQL 8.4** (`board_db`) · SQLite로 되돌리는 설정도 주석으로 있음 |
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
copy mysql.cnf.example mysql.cnf      # 그다음 mysql.cnf 의 password 를 내 비밀번호로
python manage.py migrate
python manage.py runserver
```

(MySQL에 `board_db` 와 `board_user` 가 먼저 있어야 한다 → 아래 「MySQL 준비」)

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

## MySQL 준비 (처음 한 번)

1. MySQL에 root 로 접속한다 (`mysql -u root -p` → `mysql>` 이 나온 뒤 입력)

   ```sql
   CREATE DATABASE board_db CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
   CREATE USER 'board_user'@'localhost' IDENTIFIED BY '여기에_비밀번호';
   GRANT ALL PRIVILEGES ON board_db.* TO 'board_user'@'localhost';
   GRANT ALL PRIVILEGES ON test_board_db.* TO 'board_user'@'localhost';   -- 자동 테스트용
   ```

2. `mysql.cnf.example` 을 복사해 `mysql.cnf` 를 만들고 `password` 를 위 비밀번호로 바꾼다.
   `mysql.cnf` 는 `.gitignore` 에 있어서 GitHub에 올라가지 않는다.
3. `python manage.py migrate` → 테이블이 `board_db` 에 만들어진다.

MySQL 드라이버 `mysqlclient` 는 `requirements.txt` 에 들어 있다.
SQLite로 되돌리려면 `config/settings.py` 의 주석을 바꾼다.

## 인터넷에 공개하기 (Supabase + Render)

| 무엇 | 역할 |
|---|---|
| Supabase | DB (PostgreSQL). 환경 변수 `DATABASE_URL` 이 있으면 이 DB를 쓴다 |
| Render | Django 서버를 24시간 실행 (무료, `render.yaml` · `build.sh`) |

1. Supabase 프로젝트를 만들고 **Connect → Session pooler** 주소를 복사한다.
2. 내 PC `.env` 에 `DATABASE_URL=...` 을 넣고 `python manage.py migrate` → Supabase에 테이블 생성.
3. Render → **New → Blueprint** → 이 GitHub 저장소 → `DATABASE_URL` 입력 → 배포.
4. 노선도 인증키는 `/admin` → **API 인증키** 에 이름 `data_go_kr` 로 넣는다.

내 PC(Windows)에서 MySQL까지 쓰려면 `pip install -r requirements-local.txt`
(Render 는 `requirements.txt` 만 설치 — mysqlclient 제외).

## 주의

- `SECRET_KEY` 는 개발용 기본값이 들어 있다. 실제로 배포할 때는 환경 변수 `DJANGO_SECRET_KEY` 로 새 키를 넣는다.
- `.venv/` 와 `db.sqlite3` 는 Git에 올리지 않는다 (`.gitignore`).
