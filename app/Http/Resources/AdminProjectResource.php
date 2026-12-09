<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AdminProjectResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $path = $this->thumbnail_url;

        return [
            'id' => $this->id,
            'title' => $this->title,
            'slug' => $this->slug,
            'summary' => $this->summary,
            'description' => $this->description,
            'thumbnail_path' => $path,
            'thumbnail_url' => $path
                ? (preg_match('#^https?://#i', $path) ? $path : asset($path))
                : null,
            'demo_url' => $this->demo_url,
            'github_url' => $this->github_url,
            'is_featured' => $this->is_featured,
            'skills' => SkillResource::collection($this->whenLoaded('skills')),
            'deleted_at' => $this->deleted_at?->toIso8601String(),
        ];
    }
}
