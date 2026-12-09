<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ProjectRequest;
use App\Http\Resources\AdminProjectResource;
use App\Models\Project;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Str;

class AdminProjectController extends Controller
{
    public function index()
    {
        return AdminProjectResource::collection(
            Project::with('skills')->orderBy('id')->get()
        );
    }

    public function trashed()
    {
        return AdminProjectResource::collection(
            Project::onlyTrashed()
                ->with('skills')
                ->orderByDesc('deleted_at')
                ->get()
        );
    }

    public function store(ProjectRequest $request): JsonResponse
    {
        $data = $request->safe()->except('skill_ids');

        if (empty($data['slug'])) {
            $data['slug'] = $this->uniqueSlug($data['title']);
        }

        $project = Project::create($data);
        $project->skills()->sync($request->validated('skill_ids', []));

        return (new AdminProjectResource($project->load('skills')))
            ->response()
            ->setStatusCode(201);
    }

    public function update(ProjectRequest $request, int $id)
    {
        $project = Project::findOrFail($id);
        $data = $request->safe()->except('skill_ids');

        if (array_key_exists('slug', $data) && empty($data['slug'])) {
            unset($data['slug']);
        }

        $project->update($data);

        if ($request->has('skill_ids')) {
            $project->skills()->sync($request->validated('skill_ids'));
        }

        return new AdminProjectResource($project->load('skills'));
    }

    public function destroy(int $id): JsonResponse
    {
        Project::findOrFail($id)->delete();

        return response()->json([
            'message' => 'Project moved to trash.',
        ]);
    }

    public function restore(int $id)
    {
        $project = Project::onlyTrashed()->findOrFail($id);
        $project->restore();

        return new AdminProjectResource($project->load('skills'));
    }

    private function uniqueSlug(string $title): string
    {
        $base = Str::slug($title) ?: 'project';
        $slug = $base;
        $counter = 2;

        while (Project::withTrashed()->where('slug', $slug)->exists()) {
            $slug = $base.'-'.$counter++;
        }

        return $slug;
    }
}
