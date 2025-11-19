import type { User, CreateUserData, LoginCredentials } from "../../domain/entities/User"
import type { UserRepository } from "../../domain/repositories/UserRepository"

export class InMemoryUserRepository implements UserRepository {
  private users: User[] = [
    {
      id: "1",
      username: "admin",
      email: "admin@clinica.com",
      role: "admin",
      activo: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: "2",
      username: "dra.fernandez",
      email: "maria.fernandez@clinica.com",
      role: "doctor",
      doctorId: "1",
      activo: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: "3",
      username: "dra.vasquez",
      email: "carmen.vasquez@clinica.com",
      role: "doctor",
      doctorId: "2",
      activo: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ]

  // Simulamos contraseñas (en producción estarían hasheadas)
  private passwords: Record<string, string> = {
    admin: "admin123",
    "dra.fernandez": "doctor123",
    "dra.vasquez": "doctor123",
  }

  async findAll(): Promise<User[]> {
    return [...this.users]
  }

  async findById(id: string): Promise<User | null> {
    return this.users.find((u) => u.id === id) || null
  }

  async findByUsername(username: string): Promise<User | null> {
    return this.users.find((u) => u.username === username) || null
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.users.find((u) => u.email === email) || null
  }

  async create(data: CreateUserData): Promise<User> {
    const user: User = {
      id: Date.now().toString(),
      username: data.username,
      email: data.email,
      role: data.role,
      doctorId: data.doctorId,
      activo: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    this.users.push(user)
    this.passwords[data.username] = data.password
    return user
  }

  async update(id: string, data: Partial<User>): Promise<User> {
    const index = this.users.findIndex((u) => u.id === id)
    if (index === -1) {
      throw new Error("Usuario no encontrado")
    }

    this.users[index] = {
      ...this.users[index],
      ...data,
      updatedAt: new Date(),
    }

    return this.users[index]
  }

  async delete(id: string): Promise<void> {
    const index = this.users.findIndex((u) => u.id === id)
    if (index === -1) {
      throw new Error("Usuario no encontrado")
    }

    const user = this.users[index]
    delete this.passwords[user.username]
    this.users.splice(index, 1)
  }

  async authenticate(credentials: LoginCredentials): Promise<User | null> {
    const user = await this.findByUsername(credentials.username)
    if (!user) {
      return null
    }

    const storedPassword = this.passwords[credentials.username]
    if (storedPassword !== credentials.password) {
      return null
    }

    return user
  }
}