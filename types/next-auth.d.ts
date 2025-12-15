import 'next-auth'

declare module 'next-auth' {
  interface User {
    id: string
    permissions?: string[]
  }

  interface Session {
    user: {
      id: string
      email: string
      name: string | null
      permissions?: string[]
    }
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id?: string
    permissions?: string[]
  }
}

