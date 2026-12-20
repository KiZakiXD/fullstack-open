import styled from 'styled-components'

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-width: 320px;
`

const Input = styled.input`
  padding: 6px;
`

const Button = styled.button`
  background: Bisque;
  font-size: 1em;
  padding: 0.25em 1em;
  border: 2px solid Chocolate;
  border-radius: 3px;
  align-self: flex-start;
`

const LoginForm = ({
  handleSubmit,
  username,
  password,
  setUsername,
  setPassword,
}) => {
  return (
    <div>
      <h2>Log in to application</h2>
      <Form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="username">username</label>{' '}
          <Input
            id="username"
            type="text"
            value={username}
            name="Username"
            autoComplete="username"
            onChange={({ target }) => setUsername(target.value)}
          />
        </div>
        <div>
          <label htmlFor="password">password</label>{' '}
          <Input
            id="password"
            type="password"
            value={password}
            name="Password"
            autoComplete="current-password"
            onChange={({ target }) => setPassword(target.value)}
          />
        </div>
        <Button type="submit">login</Button>
      </Form>
    </div>
  )
}

export default LoginForm
