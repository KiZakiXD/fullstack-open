import { create } from 'zustand'
import blogService from './services/blogs'
import userService from './services/users'

export const useNotificationStore = create((set, get) => ({
  notification: null,
  timeoutId: null,
  setNotification: (message, type = 'success', seconds = 5) => {
    const previousTimeout = get().timeoutId
    if (previousTimeout) {
      clearTimeout(previousTimeout)
    }
    const timeoutId = setTimeout(() => {
      set({ notification: null, timeoutId: null })
    }, seconds * 1000)
    set({ notification: { message, type }, timeoutId })
  },
}))

export const useUserStore = create((set) => ({
  user: null,
  setUser: (user) => set({ user }),
  logout: () => {
    window.localStorage.removeItem('loggedBlogappUser')
    set({ user: null })
  },
}))

export const useBlogStore = create((set, get) => ({
  blogs: [],
  initializeBlogs: async () => {
    const blogs = await blogService.getAll()
    set({ blogs })
  },
  createBlog: async (blogObject) => {
    const createdBlog = await blogService.create(blogObject)
    set((state) => ({ blogs: [...state.blogs, createdBlog] }))
    return createdBlog
  },
  likeBlog: async (blog) => {
    const updatedBlog = await blogService.update(blog.id, {
      ...blog,
      likes: blog.likes + 1,
      user: blog.user.id,
    })
    set((state) => ({
      blogs: state.blogs.map((b) => (b.id === blog.id ? updatedBlog : b)),
    }))
    return updatedBlog
  },
  removeBlog: async (id) => {
    await blogService.remove(id)
    set((state) => ({ blogs: state.blogs.filter((b) => b.id !== id) }))
  },
  addComment: async (id, comment) => {
    const updatedBlog = await blogService.addComment(id, comment)
    set((state) => ({
      blogs: state.blogs.map((b) => (b.id === id ? updatedBlog : b)),
    }))
    return updatedBlog
  },
}))

export const useUsersStore = create((set) => ({
  users: [],
  initializeUsers: async () => {
    const users = await userService.getAll()
    set({ users })
  },
}))
