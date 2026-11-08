<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Remove the retired journal and home features section.
     */
    public function up(): void
    {
        $this->removeArticleNavigation();

        DB::table('page_seos')
            ->where('page_key', 'articles')
            ->delete();

        Schema::dropIfExists('article_tag');
        Schema::dropIfExists('articles');
        Schema::dropIfExists('tags');
        Schema::dropIfExists('article_categories');

        Schema::table('site_settings', function (Blueprint $table): void {
            $table->dropColumn(['features_ar', 'features_en']);
        });
    }

    /**
     * Recreate the removed schema only. Removed records and JSON keys cannot
     * be restored automatically because the forward migration is destructive.
     */
    public function down(): void
    {
        Schema::table('site_settings', function (Blueprint $table): void {
            $table->json('features_ar')->nullable();
            $table->json('features_en')->nullable();
        });

        Schema::create('article_categories', function (Blueprint $table): void {
            $table->id();
            $table->string('slug')->unique();
            $table->string('name_ar')->nullable();
            $table->string('name_en')->nullable();
            $table->boolean('is_active')->default(true);
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('articles', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('article_category_id')->nullable()->constrained()->nullOnDelete();
            $table->string('slug')->unique();
            $table->boolean('ar_enabled')->default(true);
            $table->boolean('en_enabled')->default(true);
            $table->string('title_ar')->nullable();
            $table->string('title_en')->nullable();
            $table->longText('description_ar')->nullable();
            $table->longText('description_en')->nullable();
            $table->string('focus_keyphrase_ar')->nullable();
            $table->string('focus_keyphrase_en')->nullable();
            $table->string('seo_title_ar')->nullable();
            $table->string('seo_title_en')->nullable();
            $table->text('meta_description_ar')->nullable();
            $table->text('meta_description_en')->nullable();
            $table->string('image_path')->nullable();
            $table->timestamp('published_at')->nullable();
            $table->enum('status', ['draft', 'published'])->default('draft');
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('tags', function (Blueprint $table): void {
            $table->id();
            $table->string('slug')->unique();
            $table->string('name_ar')->nullable();
            $table->string('name_en')->nullable();
            $table->timestamps();
        });

        Schema::create('article_tag', function (Blueprint $table): void {
            $table->foreignId('article_id')->constrained()->cascadeOnDelete();
            $table->foreignId('tag_id')->constrained()->cascadeOnDelete();
            $table->primary(['article_id', 'tag_id']);
        });
    }

    private function removeArticleNavigation(): void
    {
        foreach (DB::table('site_settings')->get(['id', 'navigation_ar', 'navigation_en']) as $settings) {
            $updates = [];

            foreach (['navigation_ar', 'navigation_en'] as $column) {
                $navigation = $this->decodeNavigation($settings->{$column});

                if ($navigation === null || ! array_key_exists('articles', $navigation)) {
                    continue;
                }

                unset($navigation['articles']);
                $updates[$column] = json_encode($navigation, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
            }

            if ($updates !== []) {
                DB::table('site_settings')->where('id', $settings->id)->update($updates);
            }
        }
    }

    /** @return array<string, mixed>|null */
    private function decodeNavigation(mixed $value): ?array
    {
        if (is_array($value)) {
            return $value;
        }

        if (! is_string($value) || $value === '') {
            return null;
        }

        $decoded = json_decode($value, true);

        return is_array($decoded) ? $decoded : null;
    }
};
