import React from 'react';
import moment from 'moment';
import './styles.css';

class DateTimeComponent extends React.Component {
  constructor(props) {
    super(props);

    this.timer = null;

    this.state = {
      currentTime: undefined,
    }
  }

  componentWillMount() {
    this.timer = setInterval(() => {
      const dateString = moment().format('MMMM Do YYYY');
      const timeString = moment().format('h:mm:ss a');

      this.setState({
        currentTime: <span>{dateString}<br/>{timeString}</span>
      });
    }, 1000);
  }

  componentWillUnmount() {
    this.timer = null;
  }

  render() {
    const { currentTime } = this.state;

    return (
      <div className="datetime-container">
        <span className="datetime">{ currentTime }</span>
      </div>
    )
  }
}

export const DateTime = DateTimeComponent;
