<template>
  <UContainer class="min-h-screen flex items-center justify-center">
    <UCard class="w-full max-w-md">
      <template #header>
        <div class="text-center">
          <h1 class="text-2xl font-bold">Sign In</h1>
          <p class="text-(--ui-text-muted) mt-1">Sign in to your account</p>
        </div>
      </template>

      <UForm :state="formState" @submit="handleLogin" class="space-y-4">
        <UFormField label="Email" name="email">
          <UInput v-model="formState.email" type="email" placeholder="you@example.com" />
        </UFormField>

        <UFormField label="Password" name="password">
          <UInput v-model="formState.password" type="password" placeholder="••••••••" />
        </UFormField>

        <UButton type="submit" block :loading="isLoading">
          Sign In
        </UButton>
      </UForm>

      <template #footer>
        <p class="text-sm text-center text-(--ui-text-muted)">
          Don't have an account?
          <UButton variant="link" to="/register">Sign up</UButton>
        </p>
        <UAlert v-if="error" color="error" variant="soft" :title="error" class="mt-3" />
      </template>
    </UCard>
  </UContainer>
</template>

<script setup lang="ts">
definePageMeta({
  layout: false,
});

const { login, isLoading, error } = useParseAuth();
const route = useRoute();

const formState = reactive({
  email: "",
  password: "",
});

async function handleLogin() {
  try {
    await login(formState.email, formState.password);
    const redirect = (route.query.redirect as string) || "/dashboard";
    navigateTo(redirect);
  } catch {
    // error is set by composable
  }
}
</script>
