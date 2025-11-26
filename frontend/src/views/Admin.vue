<template>
  <div class="p-8 max-w-4xl mx-auto">
    <h1 class="text-2xl font-bold mb-6">Create Survey Link</h1>
    
    <div class="mb-4">
      <label class="block text-sm font-medium text-gray-700 mb-2">Survey JSON</label>
      <textarea 
        v-model="surveyJson" 
        class="w-full h-64 p-2 border rounded font-mono text-sm"
        placeholder='[
  {
    "id": 1,
    "question": "What is 2+2?",
    "options": ["3", "4", "5"],
    "type": "single"
  }
]'
      ></textarea>
    </div>

    <div class="mb-4">
      <label class="block text-sm font-medium text-gray-700 mb-2">Time Limit (minutes)</label>
      <input 
        type="number" 
        v-model="timeLimit" 
        class="w-full p-2 border rounded"
      >
    </div>

    <button 
      @click="createLink" 
      class="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
      :disabled="loading"
    >
      {{ loading ? 'Creating...' : 'Generate Link' }}
    </button>

    <div v-if="generatedLink" class="mt-6 p-4 bg-green-50 border border-green-200 rounded">
      <p class="text-green-800 font-medium">Link created:</p>
      <a :href="generatedLink" target="_blank" class="text-blue-600 underline break-all">
        {{ generatedLink }}
      </a>
    </div>

    <div v-if="error" class="mt-4 text-red-600">
      {{ error }}
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import axios from 'axios'

const surveyJson = ref('')
const timeLimit = ref(60)
const generatedLink = ref('')
const loading = ref(false)
const error = ref('')

const createLink = async () => {
  try {
    loading.value = true
    error.value = ''
    generatedLink.value = ''

    // Validate JSON
    let parsedJson
    try {
      parsedJson = JSON.parse(surveyJson.value)
    } catch (e) {
      error.value = 'Invalid JSON format'
      return
    }

    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
    const response = await axios.post(`${apiUrl}/api/create`, {
      surveyJson: parsedJson,
      timeLimitMinutes: timeLimit.value
    })

    generatedLink.value = response.data.link
  } catch (e) {
    error.value = 'Error creating link: ' + (e.response?.data?.error || e.message)
  } finally {
    loading.value = false
  }
}
</script>