<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Certificate;
use App\Models\Experience;
use App\Models\Profile;
use App\Models\Project;
use App\Models\Skill;
use Illuminate\Http\JsonResponse;

/**
 * Public, read-only portfolio endpoints (Latihan 5a).
 *
 * Every successful response uses the same envelope:
 * { "status": "success", "message": "...", "data": ... }
 */
class PortfolioController extends Controller
{
    /**
     * GET /api/portfolio/profile
     *
     * Returns the owner's public profile. Email and phone are
     * intentionally left out. Responds 404 when no profile exists.
     */
    public function profile(): JsonResponse
    {
        $profile = Profile::first();

        if ($profile === null) {
            return $this->notFound('Profile not found.');
        }

        return $this->success('Profile retrieved successfully.', [
            'name' => $profile->full_name,
            'title' => $profile->headline,
            'bio' => $profile->bio,
            'location' => $profile->location,
            'avatar_url' => $profile->photo_url ? asset($profile->photo_url) : null,
            'cv_url' => $profile->cv_url ? asset($profile->cv_url) : null,
            'github_url' => $profile->github_url,
            'linkedin_url' => $profile->linkedin_url,
            'instagram_url' => $profile->instagram_url,
        ]);
    }

    /**
     * GET /api/portfolio/skills
     *
     * Returns all skills ordered by category, then name.
     */
    public function skills(): JsonResponse
    {
        $skills = Skill::orderBy('category')
            ->orderBy('name')
            ->get()
            ->map(fn (Skill $skill) => $this->skillData($skill));

        return $this->success('Skills retrieved successfully.', $skills);
    }

    /**
     * GET /api/portfolio/projects
     *
     * Returns all projects (featured first) together with their skills.
     * with('skills') loads the relation in one extra query instead of
     * one query per project, which avoids the N+1 query problem.
     */
    public function projects(): JsonResponse
    {
        $projects = Project::with('skills')
            ->orderByDesc('is_featured')
            ->orderBy('id')
            ->get()
            ->map(fn (Project $project) => $this->projectData($project));

        return $this->success('Projects retrieved successfully.', $projects);
    }

    /**
     * GET /api/portfolio/projects/{slug}
     *
     * Returns one project by slug, with its skills.
     * Responds 404 when the slug does not exist.
     */
    public function projectDetail(string $slug): JsonResponse
    {
        $project = Project::with('skills')->where('slug', $slug)->first();

        if ($project === null) {
            return $this->notFound('Project not found.');
        }

        return $this->success(
            'Project retrieved successfully.',
            $this->projectData($project)
        );
    }

    /**
     * GET /api/portfolio/experiences
     *
     * Returns education, organization and work history, newest first.
     */
    public function experiences(): JsonResponse
    {
        $experiences = Experience::orderByDesc('start_date')
            ->get()
            ->map(fn (Experience $experience) => [
                'id' => $experience->id,
                'title' => $experience->title,
                'organization' => $experience->organization,
                'type' => $experience->type,
                'start_date' => $experience->start_date->toDateString(),
                'end_date' => $experience->end_date?->toDateString(),
                'is_current' => $experience->is_current,
                'description' => $experience->description,
            ]);

        return $this->success('Experiences retrieved successfully.', $experiences);
    }

    /**
     * GET /api/portfolio/certificates
     *
     * Returns certificates, newest first.
     */
    public function certificates(): JsonResponse
    {
        $certificates = Certificate::orderByDesc('issued_date')
            ->get()
            ->map(fn (Certificate $certificate) => [
                'id' => $certificate->id,
                'title' => $certificate->title,
                'issuer' => $certificate->issuer,
                'issued_date' => $certificate->issued_date->toDateString(),
                'credential_url' => $certificate->credential_url,
                'description' => $certificate->description,
            ]);

        return $this->success('Certificates retrieved successfully.', $certificates);
    }

    /**
     * Shapes one skill for the response (no timestamps).
     */
    private function skillData(Skill $skill): array
    {
        return [
            'id' => $skill->id,
            'name' => $skill->name,
            'category' => $skill->category,
            'icon_class' => $skill->icon,
        ];
    }

    /**
     * Shapes one project for the response (no timestamps).
     * Expects the skills relation to be eager loaded.
     */
    private function projectData(Project $project): array
    {
        return [
            'id' => $project->id,
            'title' => $project->title,
            'slug' => $project->slug,
            'summary' => $project->summary,
            'description' => $project->description,
            'thumbnail_url' => $project->thumbnail_url ? asset($project->thumbnail_url) : null,
            'demo_url' => $project->demo_url,
            'repo_url' => $project->github_url,
            'is_featured' => $project->is_featured,
            'skills' => $project->skills
                ->map(fn (Skill $skill) => $this->skillData($skill))
                ->values(),
        ];
    }

    /**
     * Builds the standard success envelope.
     */
    private function success(string $message, mixed $data, int $code = 200): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'message' => $message,
            'data' => $data,
        ], $code);
    }

    /**
     * Builds the standard 404 envelope.
     */
    private function notFound(string $message): JsonResponse
    {
        return response()->json([
            'status' => 'error',
            'message' => $message,
            'data' => null,
        ], 404);
    }
}
