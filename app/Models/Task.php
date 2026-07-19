<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Task extends Model
{
    use HasFactory;

    // השדה של הסטטוס לא נמצא כאן בכוונה  המשתמש לא שולח סטטוס, רק פעולת ההיפוך משנה אותו
    protected $fillable = [
        'title',
    ];


    // בלי ההמרה הזאת מסד הנתונים מחזיר 1 או 0, וההשוואה בצד הלקוח נשברת
    protected function casts(): array
    {
        return [
            'is_completed' => 'boolean',
        ];
    }


    public function toggle(): bool
    {
        $this->is_completed = ! $this->is_completed;

        return $this->save();
    }
}