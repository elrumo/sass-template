<template>
  <div class="min-h-screen bg-(--ui-bg)">
    <!-- Hero Section -->
    <UContainer class="py-20">
      <div class="text-center">
        <UBadge color="primary" variant="subtle" class="mb-4">
          SaaS Template
        </UBadge>
        <h1 class="text-4xl font-bold tracking-tight text-(--ui-text-highlighted) sm:text-6xl">
          Build your next
          <span class="text-(--ui-primary)">SaaS</span>
          faster
        </h1>
        <p class="mt-6 text-lg leading-8 text-(--ui-text-muted) max-w-2xl mx-auto">
          A production-ready boilerplate with Nuxt 4, Nuxt UI v4, Parse Server, and MongoDB.
          Dockerized and ready to deploy on Dokploy.
        </p>
        <div class="mt-10 flex items-center justify-center gap-x-6">
          <UButton size="lg" @click="showAuth = true">
            Get Started
          </UButton>
          <UButton size="lg" variant="outline" to="https://github.com/elrumo/sass-template" target="_blank">
            <UIcon name="i-lucide-github" class="mr-2" />
            GitHub
          </UButton>
        </div>
      </div>
    </UContainer>

    <!-- Features Grid -->
    <UContainer class="pb-20">
      <div class="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
        <UCard v-for="feature in features" :key="feature.title">
          <template #header>
            <div class="flex items-center gap-3">
              <UIcon :name="feature.icon" class="text-2xl text-(--ui-primary)" />
              <h3 class="text-lg font-semibold">{{ feature.title }}</h3>
            </div>
          </template>
          <p class="text-(--ui-text-muted)">{{ feature.description }}</p>
        </UCard>
      </div>
    </UContainer>

    <!-- Auth Modal -->
    <UModal v-model:open="showAuth">
      <UCard>
        <template #header>
          <h3 class="text-lg font-semibold">{{ isLogin ? "Sign In" : "Create Account" }}</h3>
        </template>

        <UForm :state="formState" @submit="handleAuth" class="space-y-4">
          <UFormField label="Email" name="email">
            <UInput v-model="formState.email" type="email" placeholder="you@example.com" />
          </UFormField>

          <UFormField label="Password" name="password">
            <UInput v-model="formState.password" type="password" placeholder="••••••••" />
          </UFormField>

          <UFormField v-if="!isLogin" label="Username" name="username">
            <UInput v-model="formState.username" placeholder="johndoe" />
          </UFormField>

          <UButton type="submit" block :loading="loading">
            {{ isLogin ? "Sign In" : "Create Account" }}
          </UButton>
        </UForm>

        <template #footer>
          <p class="text-sm text-center text-(--ui-text-muted)">
            {{ isLogin ? "Don't have an account?" : "Already have an account?" }}
            <UButton variant="link" @click="isLogin = !isLogin">
              {{ isLogin ? "Sign up" : "Sign in" }}
            </UButton>
          </p>
          <UAlert v-if="error" color="error" variant="soft" :title="error" class="mt-3" />
        </template>
      </UCard>
    </UModal>
  </div>
</template>

<script setup lang="ts">
const config = useRuntimeConfig();

const showAuth = ref(false);
const isLogin = ref(true);
const loading = ref(false);
const error = ref("");

const formState = reactive({
  email: "",
  password: "",
  username: "",
});

const features = [
  {
    icon: "i-lucide-layout-grid",
    title: "Nuxt 4 + Nuxt UI v4",
    description: "Full-stack Vue 3 framework with 125+ production-ready components, SSR, and auto-imports.",
  },
  {
    icon: "i-lucide-database",
    title: "Parse Server + MongoDB",
    description: "Backend-as-a-service with user auth, data storage, file uploads, and real-time queries.",
  },
  {
    icon: "i-lucide-container",
    title: "Docker Compose",
    description: "One-command deployment with all services containerized. Ready for Dokploy or any Docker host.",
  },
  {
    icon: "i-lucide-hard-drive",
    title: "S3 File Storage",
    description: "Optional S3-compatible file storage via @parse/s3-files-adapter. Works with AWS, MinIO, etc.",
  },
  {
    icon: "i-lucide-gauge",
    title: "Redis Caching",
    description: "Optional Redis for Parse Server caching. Improves performance under load.",
  },
  {
    icon: "i-lucide-settings",
    title: "Fully Configurable",
    description: "Everything controlled via environment variables. Toggle features on/off without code changes.",
  },
];

async function handleAuth() {
  loading.value = true;
  error.value = "";

  try {
    const Parse = await import("parse");
    Parse.initialize(config.public.parseAppId);
    Parse.serverURL = config.public.parseServerUrl;

    if (isLogin.value) {
      await Parse.User.logIn(formState.email, formState.password);
    } else {
      const user = new Parse.User();
      user.set("username", formState.username || formState.email);
      user.set("email", formState.email);
      user.set("password", formState.password);
      await user.signUp();
    }

    showAuth.value = false;
    navigateTo("/dashboard");
  } catch (e: any) {
    error.value = e.message || "Authentication failed";
  } finally {
    loading.value = false;
  }
}
</script>
