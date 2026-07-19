<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>ניהול משימות</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.rtl.min.css" rel="stylesheet">
    <link href="{{ asset('css/app.css') }}" rel="stylesheet">
</head>
<body class="bg-body-tertiary">

<div class="container py-5">
    <div class="row justify-content-center">
        <div class="col-lg-8">

            <h1 class="h3 mb-4">ניהול משימות</h1>

            <div id="alert-container"></div>

            <div class="card shadow-sm mb-4">
                <div class="card-body">
                    <form id="task-form" novalidate>
                        <div class="input-group">
                            <input type="text"
                                   id="task-title"
                                   name="title"
                                   class="form-control"
                                   placeholder="מה צריך לעשות?"
                                   autocomplete="off"
                                   maxlength="255">
                            <button type="submit" class="btn btn-primary" id="task-submit">
                                הוספה
                            </button>
                        </div>
                        <div class="invalid-feedback d-block" id="task-title-error"></div>
                    </form>
                </div>
            </div>

            <div class="d-flex justify-content-between align-items-center mb-3">
                <div class="btn-group btn-group-sm" role="group">
                    <button type="button" class="btn btn-outline-secondary active" data-filter="all">הכל</button>
                    <button type="button" class="btn btn-outline-secondary" data-filter="pending">לא בוצע</button>
                    <button type="button" class="btn btn-outline-secondary" data-filter="completed">בוצע</button>
                </div>
                <small class="text-muted" id="task-counter"></small>
            </div>

            <div class="card shadow-sm">
                <ul class="list-group list-group-flush" id="task-list">
                    @foreach ($tasks as $task)
                        <li class="list-group-item d-flex align-items-center gap-3 {{ $task->is_completed ? 'task-done' : '' }}"
                            data-id="{{ $task->id }}"
                            data-completed="{{ $task->is_completed ? 1 : 0 }}">

                            <input type="checkbox"
                                   class="form-check-input mt-0 task-toggle"
                                   {{ $task->is_completed ? 'checked' : '' }}>

                            <span class="task-title flex-grow-1">{{ $task->title }}</span>

                            <button type="button" class="btn btn-sm btn-outline-secondary task-edit">
                                עריכה
                            </button>
                            <button type="button" class="btn btn-sm btn-outline-danger task-delete">
                                מחיקה
                            </button>
                        </li>
                    @endforeach
                </ul>

                <div class="p-5 text-center text-muted {{ $tasks->isEmpty() ? '' : 'd-none' }}" id="empty-state">
                    אין משימות עדיין.
                </div>
            </div>

        </div>
    </div>
</div>

<div class="modal fade" id="edit-modal" tabindex="-1">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title">עריכת משימה</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <input type="hidden" id="edit-id">
                <input type="text" class="form-control" id="edit-title" maxlength="255">
                <div class="invalid-feedback d-block" id="edit-title-error"></div>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">ביטול</button>
                <button type="button" class="btn btn-primary" id="edit-save">שמירה</button>
            </div>
        </div>
    </div>
</div>

<script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
<script src="{{ asset('js/app.js') }}"></script>

</body>
</html>