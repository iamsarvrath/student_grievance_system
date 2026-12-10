import { getCategories, getDepartments } from '../services/studentService.js'

export async function categories(request, response) {
  const departmentId = request.query.departmentId ? Number(request.query.departmentId) : null
  response.json({ success: true, data: { categories: await getCategories(departmentId) } })
}

export async function departments(request, response) {
  response.json({ success: true, data: { departments: await getDepartments() } })
}
