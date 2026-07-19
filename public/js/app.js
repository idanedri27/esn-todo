$(function () {

    // הגדרת טוקן האבטחה פעם אחת לכל הבקשות, אחרת השרת דוחה אותן
    $.ajaxSetup({
        headers: {
            'X-CSRF-TOKEN': $('meta[name="csrf-token"]').attr('content')
        }
    });


    var $list = $('#task-list');
    var $emptyState = $('#empty-state');
    var $counter = $('#task-counter');
    var editModal = new bootstrap.Modal('#edit-modal');
    var currentFilter = 'all';

    // בניית השורה מתבצעת דרך אובייקטים ולא בשרשור מחרוזות, כך שהטקסט מוצג כטקסט בלבד
    function renderTask(task) {
        var $item = $('<li>', {
            'class': 'list-group-item d-flex align-items-center gap-3',
            'data-id': task.id,
            'data-completed': task.is_completed ? 1 : 0
        });

        var $checkbox = $('<input>', {
            type: 'checkbox',
            'class': 'form-check-input mt-0 task-toggle'
        }).prop('checked', task.is_completed);

        var $title = $('<span>', {
            'class': 'task-title flex-grow-1'
        }).text(task.title);

        var $edit = $('<button>', {
            type: 'button',
            'class': 'btn btn-sm btn-outline-secondary task-edit'
        }).text('עריכה');

        var $remove = $('<button>', {
            type: 'button',
            'class': 'btn btn-sm btn-outline-danger task-delete'
        }).text('מחיקה');

        if (task.is_completed) {
            $item.addClass('task-done');
        }

        return $item.append($checkbox, $title, $edit, $remove);
    }

    // הודעה צפה שנסגרת מעצמה אחרי שלוש שניות
    function showAlert(message, type) {
        var $alert = $('<div>', {
            'class': 'alert alert-' + type + ' alert-dismissible fade show'
        }).text(message);

        $('<button>', {
            type: 'button',
            'class': 'btn-close',
            'data-bs-dismiss': 'alert'
        }).appendTo($alert);

        $('#alert-container').html($alert);

        setTimeout(function () {
            $alert.alert('close');
        }, 3000);
    }

    
    // הסינון מתבצע בצד הלקוח בלבד, אין צורך לפנות לשרת רק כדי להסתיר שורות
    function applyFilter() {
        $list.children('li').each(function () {
            var isCompleted = $(this).data('completed') === 1;
            var visible = currentFilter === 'all'
                || (currentFilter === 'completed' && isCompleted)
                || (currentFilter === 'pending' && !isCompleted);

            $(this).toggleClass('d-none', !visible);
        });

        refreshState();
    }


    // עדכון המונה והודעת הרשימה הריקה אחרי כל שינוי
    function refreshState() {
        var total = $list.children('li').length;
        var done = $list.children('li').filter('[data-completed="1"]').length;
        var visible = $list.children('li').not('.d-none').length;

        $counter.text(total ? done + ' מתוך ' + total + ' בוצעו' : '');
        $emptyState.toggleClass('d-none', visible > 0);
    }

    $('#task-form').on('submit', function (event) {
        event.preventDefault();

        var $input = $('#task-title');
        var $submit = $('#task-submit');

        $('#task-title-error').text('');
        $submit.prop('disabled', true);

        $.post('/tasks', { title: $input.val() })
            .done(function (response) {
                $list.prepend(renderTask(response.task));
                $input.val('');
                applyFilter();
                showAlert(response.message, 'success');
            })
            .fail(function (xhr) {
                if (xhr.status === 422) {
                    $('#task-title-error').text(xhr.responseJSON.errors.title[0]);
                } else {
                    showAlert('אירעה שגיאה בהוספת המשימה.', 'danger');
                }
            })
            .always(function () {
                $submit.prop('disabled', false);
                $input.trigger('focus');
            });
    });

    $list.on('change', '.task-toggle', function () {
        var $item = $(this).closest('li');
        var $checkbox = $(this);

        $checkbox.prop('disabled', true);

        $.post('/tasks/' + $item.data('id') + '/toggle')
            .done(function (response) {
                 // עדכון גם בתכונה וגם בזיכרון - הסינון קורא את הערך ישירות מהמסמך
                $item.data('completed', response.task.is_completed ? 1 : 0);
                $item.attr('data-completed', response.task.is_completed ? 1 : 0);
                $item.toggleClass('task-done', response.task.is_completed);
                applyFilter();
            })
            .fail(function () {
                 // הבקשה נכשלה, מחזירים את התיבה למצב הקודם כדי שהתצוגה לא תשקר
                $checkbox.prop('checked', !$checkbox.prop('checked'));
                showAlert('לא ניתן לעדכן את סטטוס המשימה.', 'danger');
            })
            .always(function () {
                $checkbox.prop('disabled', false);
            });
    });

    $list.on('click', '.task-delete', function () {
        var $item = $(this).closest('li');

        if (!confirm('למחוק את המשימה?')) {
            return;
        }

        $.ajax({
            url: '/tasks/' + $item.data('id'),
            type: 'DELETE'
        })
            .done(function (response) {
                $item.remove();
                refreshState();
                showAlert(response.message, 'success');
            })
            .fail(function () {
                showAlert('לא ניתן למחוק את המשימה.', 'danger');
            });
    });

    $list.on('click', '.task-edit', function () {
        var $item = $(this).closest('li');

        $('#edit-id').val($item.data('id'));
        $('#edit-title').val($item.find('.task-title').text());
        $('#edit-title-error').text('');

        editModal.show();
    });

    $('#edit-save').on('click', function () {
        var id = $('#edit-id').val();
        var $save = $(this);

        $('#edit-title-error').text('');
        $save.prop('disabled', true);

        $.ajax({
            url: '/tasks/' + id,
            type: 'PUT',
            data: { title: $('#edit-title').val() }
        })
            .done(function (response) {
                $list.children('li[data-id="' + id + '"]')
                    .find('.task-title')
                    .text(response.task.title);

                editModal.hide();
                showAlert(response.message, 'success');
            })
            .fail(function (xhr) {
                if (xhr.status === 422) {
                    $('#edit-title-error').text(xhr.responseJSON.errors.title[0]);
                } else {
                    showAlert('לא ניתן לעדכן את המשימה.', 'danger');
                }
            })
            .always(function () {
                $save.prop('disabled', false);
            });
    });

    $('[data-filter]').on('click', function () {
        $('[data-filter]').removeClass('active');
        $(this).addClass('active');

        currentFilter = $(this).data('filter');
        applyFilter();
    });

    refreshState();
});