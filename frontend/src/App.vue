<template>
  <div class="min-h-screen bg-gray-100">
    <nav class="bg-white shadow mb-4" v-if="!$route.path.startsWith('/test/')">
      <div class="max-w-6xl mx-auto px-4">
        <div class="flex justify-between h-16">
          <div class="flex space-x-8">
            <router-link
              to="/"
              class="inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium"
              :class="$route.path === '/' ? 'border-blue-500 text-gray-900' : 'border-transparent text-gray-500 hover:text-gray-700'"
            >
              Create Survey
            </router-link>
            <router-link
              to="/results"
              class="inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium"
              :class="$route.path === '/results' ? 'border-blue-500 text-gray-900' : 'border-transparent text-gray-500 hover:text-gray-700'"
            >
              Results
            </router-link>
          </div>
        </div>
      </div>
    </nav>
    <router-view />
  </div>
</template>
