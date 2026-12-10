import { getDashboard, getProfile, updateProfile } from '../services/studentService.js'

export async function dashboard(request, response) {
  response.json({ success: true, data: await getDashboard(request.user.id) })
}

export async function profile(request, response) {
  response.json({ success: true, data: { profile: await getProfile(request.user.id) } })
}

export async function updateStudentProfile(request, response) {
  response.json({ success: true, message: 'Profile updated.', data: { profile: await updateProfile(request.user.id, request.body.phone.trim()) } })
}
