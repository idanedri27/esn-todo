# ניהול משימות

אפליקציית ניהול משימות בלרוול, בעברית ובכיוון RTL. כל הפעולות על המשימות רצות ב-AJAX בלי רענון של הדף.

## תכולה

- הצגה, הוספה, סימון כבוצע, עריכה ומחיקה של משימות
- סינון לפי סטטוס בצד הלקוח
- ולידציה בשרת עם הודעות שגיאה בעברית
- ממשק RTL מלא

## דרישות

- PHP 8.3 ומעלה
- Composer
- MySQL 8

## התקנה



```bash
git clone https://github.com/idanedri27/esn-todo.git
cd esn-todo
composer install
cp .env.example .env
php artisan key:generate
```

יוצרים מסד נתונים ריק:

```sql
CREATE DATABASE esn_todo CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

ומעדכנים ב-`.env` את פרטי החיבור:

```
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=esn_todo
DB_USERNAME=root
DB_PASSWORD=
```

ואז:

```bash
php artisan migrate
php artisan serve
```

האפליקציה עולה ב-http://127.0.0.1:8000

## נקודות קצה

| שיטה | נתיב | תיאור |
| --- | --- | --- |
| GET | `/` | רשימת המשימות |
| POST | `/tasks` | הוספת משימה |
| POST | `/tasks/{task}/toggle` | היפוך סטטוס |
| PUT | `/tasks/{task}` | עדכון כותרת |
| DELETE | `/tasks/{task}` | מחיקה |

כל התשובות חוזרות ב-JSON באותו מבנה:

```json
{
  "success": true,
  "message": "המשימה נוספה בהצלחה.",
  "task": { "id": 1, "title": "משימה לדוגמה", "is_completed": false }
}
```

## מסד הנתונים

טבלת `tasks`: `id`, `title` (מחרוזת עד 255, חובה), `is_completed` (בוליאני, ברירת מחדל false, מאונדקס) וחותמות זמן.

## קבצים עיקריים

- `app/Http/Controllers/TaskController.php` — הלוגיקה של נקודות הקצה
- `app/Http/Requests` — ולידציה והודעות שגיאה
- `app/Models/Task.php` — המודל ופעולת היפוך הסטטוס
- `resources/views/tasks/index.blade.php` — התבנית
- `public/js/app.js` — צד הלקוח: AJAX, סינון ומודאל העריכה
- `routes/web.php` — המסלולים

## טכנולוגיות

Laravel 13 עם Eloquent ו-Form Requests בצד השרת, Bootstrap 5.3 RTL עם jQuery בצד הלקוח, ו-MySQL כמסד נתונים.

## הערות מימוש

שינוי סטטוס המשימה מוגדר כ-`POST` ולא כ-`PATCH` בהתאם למפרט המשימה, אף שמבחינת REST העדכון היה מתאים יותר.

השדה `is_completed` לא נמצא ב-`fillable` בכוונה — המשתמש לא שולח סטטוס, רק פעולת ההיפוך משנה אותו. במודל הוא מומר ל-boolean, אחרת מסד הנתונים מחזיר 1 או 0 וההשוואה בצד הלקוח נשברת.

## כותב הפרויקט

עידן אדרי
