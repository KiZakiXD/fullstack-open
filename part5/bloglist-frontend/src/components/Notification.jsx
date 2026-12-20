import styled from 'styled-components'

const Message = styled.div`
  color: ${(props) => (props.$type === 'error' ? 'red' : 'green')};
  background: lightgrey;
  font-size: 20px;
  border-style: solid;
  border-radius: 5px;
  padding: 10px;
  margin-bottom: 10px;
`

const Notification = ({ message, type }) => {
  if (message === null) {
    return null
  }

  return <Message $type={type}>{message}</Message>
}

export default Notification
