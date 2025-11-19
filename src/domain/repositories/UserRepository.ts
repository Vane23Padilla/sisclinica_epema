import type { User, CreateUserData, LoginCredentials, UserWithResetPassword } from "../entities/User"

export interface UserRepository {
  findAll(): Promise<User[]>
  findById(id: string): Promise<User | null>
  findByCedula(cedula: string): Promise<User | null>
  findByEmail(email: string, id?: string): Promise<UserWithResetPassword | null>
  create(data: CreateUserData): Promise<User>
  update(id: string, data: Partial<User>): Promise<User>
  delete(id: string): Promise<void>
  authenticate(credentials: LoginCredentials): Promise<User | null>
  sendCode(email: string): Promise<void>
  resetPassword(email: string, code: string, password: string): Promise<void>
}
