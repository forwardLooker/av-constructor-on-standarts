import React from 'react';
import {UtilFunctions} from '../M/Fundamentals/10-UtilFunctions.js'

export function AVLabel(props) {
  const {
    className = "",
    color = null,
    justifyMode = "center"
  } = props;
  
  return (
    <label className={`inline-block row
         justify-${justifyMode}
         align-center
         color-gaz-text-primary
         ${className}`}
      {...UtilFunctions.R.omit(['className', 'justifyMode'], props)}
      style={color ? ({ color: color }) : null}
    >
      {props.children}
    </label>
  )
}
