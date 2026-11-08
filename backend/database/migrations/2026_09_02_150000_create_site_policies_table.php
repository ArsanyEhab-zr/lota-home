<?php

use App\Support\PolicyContentDefaults;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('site_policies', function (Blueprint $table): void {
            $table->id();
            $table->string('policy_key')->unique();
            $table->string('eyebrow_ar')->nullable();
            $table->string('eyebrow_en')->nullable();
            $table->string('title_ar')->nullable();
            $table->string('title_en')->nullable();
            $table->text('intro_ar')->nullable();
            $table->text('intro_en')->nullable();
            $table->date('last_updated_at')->nullable();
            $table->json('sections_ar')->nullable();
            $table->json('sections_en')->nullable();
            $table->timestamps();
        });

        $timestamp = now();

        DB::table('site_policies')->upsert(
            array_map(
                static fn (array $policy): array => [
                    ...$policy,
                    'sections_ar' => json_encode($policy['sections_ar'], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR),
                    'sections_en' => json_encode($policy['sections_en'], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR),
                    'created_at' => $timestamp,
                    'updated_at' => $timestamp,
                ],
                PolicyContentDefaults::pages(),
            ),
            ['policy_key'],
            [
                'eyebrow_ar',
                'eyebrow_en',
                'title_ar',
                'title_en',
                'intro_ar',
                'intro_en',
                'last_updated_at',
                'sections_ar',
                'sections_en',
                'updated_at',
            ],
        );
    }

    public function down(): void
    {
        Schema::dropIfExists('site_policies');
    }
};
