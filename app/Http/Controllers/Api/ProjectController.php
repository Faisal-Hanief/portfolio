<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProjectResource;
use App\Models\Project;

class ProjectController extends Controller
{
    public function index()
    {
        $projects = Project::with('skills')->orderBy('id')->get();

        return ProjectResource::collection($projects);
    }

    public function show(string $slug)
    {
        $project = Project::with('skills')->where('slug', $slug)->firstOrFail();

        return new ProjectResource($project);
    }
}
