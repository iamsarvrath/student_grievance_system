export function sanitizeUser(user) {
  if (!user) return null

  return {
    id: user.id,
    name: `${user.first_name} ${user.last_name}`.trim(),
    firstName: user.first_name,
    lastName: user.last_name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    isActive: Boolean(user.is_active),
    studentId: user.student_id || null,
    employeeId: user.employee_id || null,
  }
}
