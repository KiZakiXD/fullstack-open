require('dotenv').config()
const mongoose = require('mongoose')
const { Author, Book, User } = require('./models')

const authors = [
  { name: 'Robert Martin', born: 1952 },
  { name: 'Martin Fowler', born: 1963 },
  { name: 'Fyodor Dostoevsky', born: 1821 },
  { name: 'Joshua Kerievsky' },
  { name: 'Sandi Metz' },
]

const books = [
  {
    title: 'Clean Code',
    published: 2008,
    author: 'Robert Martin',
    genres: ['refactoring'],
  },
  {
    title: 'Agile software development',
    published: 2002,
    author: 'Robert Martin',
    genres: ['agile', 'patterns', 'design'],
  },
  {
    title: 'Refactoring, edition 2',
    published: 2018,
    author: 'Martin Fowler',
    genres: ['refactoring'],
  },
  {
    title: 'Refactoring to patterns',
    published: 2008,
    author: 'Joshua Kerievsky',
    genres: ['refactoring', 'patterns'],
  },
  {
    title: 'Practical Object-Oriented Design, An Agile Primer Using Ruby',
    published: 2012,
    author: 'Sandi Metz',
    genres: ['refactoring', 'design'],
  },
  {
    title: 'Crime and punishment',
    published: 1866,
    author: 'Fyodor Dostoevsky',
    genres: ['classic', 'crime'],
  },
  {
    title: 'The Demon ', 
    published: 1872,
    author: 'Fyodor Dostoevsky',
    genres: ['classic', 'revolution'],
  },
]

const seed = async () => {
  mongoose.set('strictQuery', false)
  await mongoose.connect(process.env.MONGODB_URI)
  await Book.deleteMany({})
  await Author.deleteMany({})
  await User.deleteMany({})
  const savedAuthors = {}
  for (const authorData of authors) {
    const author = await new Author(authorData).save()
    savedAuthors[author.name] = author
  }
  for (const bookData of books) {
    const book = new Book({
      ...bookData,
      author: savedAuthors[bookData.author]._id,
    })
    await book.save()
  }
  await new User({ username: 'mluukkai', favoriteGenre: 'refactoring' }).save()
  console.log('seed data saved')
  await mongoose.connection.close()
}

seed().catch(async (error) => {
  console.error(error.message)
  await mongoose.connection.close()
  process.exit(1)
})
