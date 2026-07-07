<template>
  <UContainer class="py-10">
    <div class="max-w-2xl mx-auto">
      <div class="flex items-center justify-between mb-8">
        <div>
          <h1 class="text-3xl font-bold">Dashboard</h1>
          <p class="text-(--ui-text-muted) mt-1">
            Welcome back, {{ user?.get?.("username") || user?.username || "User" }}
          </p>
        </div>
        <UButton variant="outline" color="error" @click="logout">
          Sign Out
        </UButton>
      </div>

      <!-- API Test -->
      <UCard class="mb-6">
        <template #header>
          <h2 class="text-lg font-semibold">API Health Check</h2>
        </template>
        <div v-if="apiStatus" class="space-y-2">
          <p><strong>Status:</strong> {{ apiStatus.status }}</p>
          <p><strong>Timestamp:</strong> {{ apiStatus.timestamp }}</p>
          <p><strong>Node:</strong> {{ apiStatus.runtime?.node }}</p>
        </div>
        <UButton size="sm" @click="checkApi" :loading="apiLoading" class="mt-4">
          Test API
        </UButton>
      </UCard>

      <!-- Auth Profile -->
      <UCard>
        <template #header>
          <h2 class="text-lg font-semibold">Your Profile</h2>
        </template>
        <div v-if="profile" class="space-y-2">
          <p><strong>ID:</strong> {{ profile.id }}</p>
          <p><strong>Username:</strong> {{ profile.username }}</p>
          <p><strong>Email:</strong> {{ profile.email }}</p>
        </div>
        <UButton size="sm" @click="fetchProfile" :loading="profileLoading" class="mt-4">
          Fetch Profile
        </UButton>
      </UCard>
    </div>
  </UContainer>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: "auth",
});

const { user, logout, fetchMe, getAuthHeaders } = useParseAuth();

// API health check
const apiStatus = ref<any>(null);
const apiLoading = ref(false);

async function checkApi() {
  apiLoading.value = true;
  try {
    apiStatus.value = await $fetch("/api/test");
  } catch (e: any) {
    apiStatus.value = { status: "error", message: e.message };
  } finally {
    apiLoading.value = false;
  }
}

// Profile
const profile = ref<any>(null);
const profileLoading = ref(false);

async function fetchProfile() {
  profileLoading.value = true;
  try {
    profile.value = await fetchMe();
  } catch (e: any) {
    profile.value = { error: e.message };
  } finally {
    profileLoading.value = false;
  }
}
</script>
