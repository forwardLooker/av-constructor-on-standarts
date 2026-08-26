import React from 'react';
import styled from 'styled-components';

const StandartButton = styled.button`
      display: inline-block;
      text-align: center;
      color: white;
      background-color: #1b1c1f;
      padding: 5px 16px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      user-select: none;
      border-radius: 8px;
      
      &:hover {
        opacity: 0.90;
      }
      &:disabled {
        opacity: 0.20;
      }
    `;

export function AVButton(props) {
  return (
    <StandartButton {...props}>
      {props.children}
    </StandartButton>
  )
}
