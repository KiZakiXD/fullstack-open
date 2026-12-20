const { test, expect } = require('@playwright/test')

const loginWith = async (page, username, password) => {
  await page.getByRole('link', { name: 'login' }).click()
  await page.getByLabel('username').fill(username)
  await page.getByLabel('password').fill(password)
  await page.getByRole('button', { name: 'login' }).click()
}

const createBlog = async (page, title, author, url) => {
  await page.getByRole('link', { name: 'create new' }).click()
  await page.getByPlaceholder('write blog title here').fill(title)
  await page.getByPlaceholder('write blog author here').fill(author)
  await page.getByPlaceholder('write blog url here').fill(url)
  await page.getByRole('button', { name: 'create' }).click()
  await expect(page.getByText(`a new blog ${title} by ${author} added`)).toBeVisible()
}

const openBlog = async (page, title, author) => {
  await page.getByRole('link', { name: `${title} ${author}` }).click()
}

test.describe('Blog app', () => {
  test.beforeEach(async ({ page, request }) => {
    await request.post('http://localhost:3003/api/testing/reset')
    await request.post('http://localhost:3003/api/users', {
      data: {
        name: 'Matti Luukkainen',
        username: 'mluukkai',
        password: 'salainen',
      },
    })
    await request.post('http://localhost:3003/api/users', {
      data: {
        name: 'Arto Hellas',
        username: 'hellas',
        password: 'salainen',
      },
    })
    await page.goto('/')
  })

  test('Login form is shown', async ({ page }) => {
    await page.getByRole('link', { name: 'login' }).click()
    await expect(
      page.getByRole('heading', { name: 'Log in to application' })
    ).toBeVisible()
    await expect(page.getByLabel('username')).toBeVisible()
    await expect(page.getByLabel('password')).toBeVisible()
  })

  test.describe('Login', () => {
    test('succeeds with correct credentials', async ({ page }) => {
      await loginWith(page, 'mluukkai', 'salainen')
      await expect(page.getByText('Matti Luukkainen logged in')).toBeVisible()
    })

    test('fails with wrong credentials', async ({ page }) => {
      await loginWith(page, 'mluukkai', 'wrong')
      const errorDiv = page.getByText('wrong username or password')
      await expect(errorDiv).toBeVisible()
      await expect(errorDiv).toHaveCSS('color', 'rgb(255, 0, 0)')
      await expect(page.getByText('Matti Luukkainen logged in')).not.toBeVisible()
    })
  })

  test.describe('When logged in', () => {
    test.beforeEach(async ({ page }) => {
      await loginWith(page, 'mluukkai', 'salainen')
    })

    test('a new blog can be created', async ({ page }) => {
      await createBlog(
        page,
        'a blog created by playwright',
        'Matti Luukkainen',
        'https://example.com/playwright'
      )
      await expect(
        page.getByRole('link', {
          name: 'a blog created by playwright Matti Luukkainen',
        })
      ).toBeVisible()
    })

    test.describe('and a blog exists', () => {
      test.beforeEach(async ({ page }) => {
        await createBlog(
          page,
          'another blog by playwright',
          'Matti Luukkainen',
          'https://example.com/another'
        )
      })

      test('the blog can be liked', async ({ page }) => {
        await openBlog(page, 'another blog by playwright', 'Matti Luukkainen')
        await expect(page.getByText('likes 0')).toBeVisible()
        await page.getByRole('button', { name: 'like' }).click()
        await expect(page.getByText('likes 1')).toBeVisible()
      })

      test('the user who added the blog can delete it', async ({ page }) => {
        await openBlog(page, 'another blog by playwright', 'Matti Luukkainen')
        page.on('dialog', async (dialog) => {
          await dialog.accept()
        })
        await page.getByRole('button', { name: 'remove' }).click()
        await expect(
          page.getByRole('link', {
            name: 'another blog by playwright Matti Luukkainen',
          })
        ).not.toBeVisible()
      })

      test('only the creator sees the delete button', async ({ page }) => {
        await page.getByRole('button', { name: 'logout' }).click()
        await loginWith(page, 'hellas', 'salainen')
        await openBlog(page, 'another blog by playwright', 'Matti Luukkainen')
        await expect(page.getByRole('button', { name: 'like' })).toBeVisible()
        await expect(
          page.getByRole('button', { name: 'remove' })
        ).not.toBeVisible()
      })
    })

    test('blogs are ordered by likes', async ({ page }) => {
      await createBlog(page, 'first blog', 'Author One', 'https://example.com/1')
      await createBlog(page, 'second blog', 'Author Two', 'https://example.com/2')
      await createBlog(page, 'third blog', 'Author Three', 'https://example.com/3')

      await openBlog(page, 'second blog', 'Author Two')
      await page.getByRole('button', { name: 'like' }).click()
      await expect(page.getByText('likes 1')).toBeVisible()
      await page.getByRole('button', { name: 'like' }).click()
      await expect(page.getByText('likes 2')).toBeVisible()

      await page.getByRole('link', { name: 'blogs' }).click()
      await openBlog(page, 'third blog', 'Author Three')
      await page.getByRole('button', { name: 'like' }).click()
      await expect(page.getByText('likes 1')).toBeVisible()

      await page.getByRole('link', { name: 'blogs' }).click()
      const blogElements = page.locator('.blog')
      await expect(blogElements.nth(0)).toContainText('second blog')
      await expect(blogElements.nth(1)).toContainText('third blog')
      await expect(blogElements.nth(2)).toContainText('first blog')
    })
  })
})
