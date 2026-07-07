<template>
  <UContainer class="min-h-screen flex items-center justify-center">
    <UCard class="w-full max-w-md">
      <template #header>
        <div class="text-center">
          <h1 class="text-2xl font-bold">Create Account</h1>
          <p class="text-(--ui-text-muted) mt-1">Get started with your account</p>
        </div>
      </template>

      <UForm :state="formState" @submit="handleSignup" class="space-y-4">
        <UFormField label="Username" name="username">
          <UInput v-model="formState.username" placeholder="johndoe" />
        </UFormField>

        <UFormField label="Email" name="email">
          <UInput v-model="formState.email" type="email" placeholder="you@example.com" />
        </UFormField>

        <UFormField label="Password" name="password">
          <UInput v-model="formState.password" type="password" placeholder="••••••••" />
        </UFormField>

        <UButton type="submit" block :loading="isLoading">
          Create Account
        </UButton>
      </UForm>

      <template #footer>
        <p class="text-sm text-center text-(--ui-text-muted)">
          Already have an account?
          <UButton variant="link" to="/login">Sign in</UButton>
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

const { signup, isLoading, error } = useParseAuth();

const formState = reactive({
  username: "",
  email: "",
  password: "",
});

async function handleSignup() {
  try {
    await signup(formState.username, formState.email, formState.password);
    navigateTo("/dashboard");
  } catch {
    // error is set by composable
  }
}
</script>
