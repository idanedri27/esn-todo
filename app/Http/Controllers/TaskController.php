<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreTaskRequest;
use App\Http\Requests\UpdateTaskRequest;
use App\Models\Task;
use Illuminate\Http\JsonResponse;
use Illuminate\View\View;

class TaskController extends Controller
{
    public function index(): View
    {
        $tasks = Task::latest()->get();

        return view('tasks.index', compact('tasks'));
    }

    // כל התשובות בנויות באותו מבנה כדי שהצד הלקוח יטפל בהן בצורה אחידה
    // --------------------------------------------------------------------------
    
    public function store(StoreTaskRequest $request): JsonResponse
    {
        $task = Task::create($request->validated());

        return response()->json([
            'success' => true,
            'message' => 'המשימה נוספה בהצלחה.',
            'task' => $task,
        ], 201);
    }

    public function toggle(Task $task): JsonResponse
    {
        $task->toggle();

        return response()->json([
            'success' => true,
            'message' => 'סטטוס המשימה עודכן.',
            'task' => $task,
        ]);
    }

    public function update(UpdateTaskRequest $request, Task $task): JsonResponse
    {
        $task->update($request->validated());

        return response()->json([
            'success' => true,
            'message' => 'המשימה עודכנה בהצלחה.',
            'task' => $task,
        ]);
    }

    public function destroy(Task $task): JsonResponse
    {
        $task->delete();

        return response()->json([
            'success' => true,
            'message' => 'המשימה נמחקה בהצלחה.',
        ]);
    }
}