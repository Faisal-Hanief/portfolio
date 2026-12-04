<?php

namespace Database\Seeders;

use App\Models\Skill;
use Illuminate\Database\Seeder;

/**
 * Sets the proficiency level of each skill by name.
 * Only the level column changes, so it is safe to run on existing data.
 */
class SkillLevelSeeder extends Seeder
{
    /** @var array<string, string> */
    private const LEVELS = [
        'JavaScript' => 'Beginner',
        'MySQL' => 'Beginner',
        'Figma' => 'Beginner',
        'HTML' => 'Intermediate',
        'CSS' => 'Intermediate',
        'Tailwind CSS' => 'Intermediate',
        'Flutter' => 'Intermediate',
        'Dart' => 'Intermediate',
        'PHP' => 'Intermediate',
        'Laravel' => 'Intermediate',
        'REST API' => 'Intermediate',
        'Firebase' => 'Intermediate',
        'Git' => 'Intermediate',
        'GitHub' => 'Intermediate',
        'Visual Studio Code' => 'Intermediate',
    ];

    public function run(): void
    {
        foreach (self::LEVELS as $name => $level) {
            Skill::where('name', $name)->update(['level' => $level]);
        }
    }
}
