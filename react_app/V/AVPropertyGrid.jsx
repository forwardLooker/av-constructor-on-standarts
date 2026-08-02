import React, { useCallback, useState } from 'react';
import styled from 'styled-components';

import {UtilFunctions} from '../M/Fundamentals/10-UtilFunctions.js'

import { AVField } from "../VM/5-AVField.jsx";
import { AVIcon } from './icons/AVIcon.jsx';

const TreeRow = styled.div`
      cursor: pointer;
      overflow: hidden;
      //&:hover {
      //  border: 1px solid black;
      //}
      &.selected {
        border: 1px solid black;
      }
    `;

const IconContainer= styled.div`
      width: 16px;
      display: flex;
      flex-shrink: 0;
      justify-content: center;
      &.expanded {
        transform: rotate(90deg);
        transition: transform .2s ease-in-out;
      }
    `;


export function AVPropertyGrid(props) {
  const {
    inspectedItem = null,
    propertyItems = [],
    isStructuredFillingOfInspectedItem = false, // Пока не рекурсивно на только на 1 уровень вложенности
    onChangeFunc = UtilFunctions.noop,
  } = props;
  
  const [updateCount, forceUpdate] = useState(0);

  const renderPropGridField = useCallback((propertyItem, parentItem) => {
    let value;
    if (isStructuredFillingOfInspectedItem && parentItem) {
      if (typeof inspectedItem[parentItem.name] === 'object') {
        value = inspectedItem[parentItem.name][propertyItem.name];
      }
    } else {
      value = inspectedItem[propertyItem.name];
    }
    return (
      <AVField
        fieldItem={propertyItem}
        value={value}
        onChangeFunc={value => {
          // работает токо на 1 уровень вложенности, не рекурсивно
          if (isStructuredFillingOfInspectedItem && parentItem) {
            if (typeof inspectedItem[parentItem.name] !== 'object') {
              inspectedItem[parentItem.name] = {};
            }
            inspectedItem[parentItem.name][propertyItem.name] = value;
          } else {
            inspectedItem[propertyItem.name] = value;
          }
          forceUpdate(updateCount + 1); //чтобы выпадающие списки обновить
          onChangeFunc(value, propertyItem, inspectedItem, parentItem)
        }}
        inspectedObject={inspectedItem}
      ></AVField>
    )
  }, [isStructuredFillingOfInspectedItem, inspectedItem, onChangeFunc]);
  
  const toggleExpand = useCallback((i) => {
    i.expanded = !i.expanded;
    forceUpdate(updateCount + 1);
  }, [updateCount]);
  
  const renderNestedItems = useCallback((nestedItems, level, parentItem) => {
    if (!inspectedItem) {
      return '';
    }

    let items = propertyItems || [];
    let nestingLevel = level || 0;
    if (UtilFunctions.notEmpty(nestedItems)) {
      items = nestedItems;
    }
    if (UtilFunctions.isEmpty(nestedItems) && nestingLevel > 0) {
      return '';
    }
    items = items.filter(i => !(typeof i.hideIfFunc === 'function' && i.hideIfFunc()));
    return (
      <div className={`_av-property-grid-root flex-1 col ${nestingLevel > 0 ? 'margin-left-16' : ''} bg-property-grid`}>
        {items.map((propertyItem, idx) => (
          <div className="col" key={propertyItem.name || idx}>
            <TreeRow className={`tree-row row align-center margin-top-2 ${propertyItem.selected ? 'selected' : ''}`}>
              {/*<AVPropertyGrid.styles.treeRowExpander className={`tree-row-expander ${propertyItem.expanded ? 'expanded' : ''} ${this.isEmpty(propertyItem.items) ? 'invisible': ''}`}*/}
              {/*  onClick={() => this._toggleExpand(propertyItem)}*/}
              {/*>{'>'}</AVPropertyGrid.styles.treeRowExpander>*/}
              <IconContainer className={`tree-row-expander ${propertyItem.expanded ? 'expanded' : ''} ${UtilFunctions.isEmpty(propertyItem.items) ? 'invisible' : ''}`}
                onClick={() => toggleExpand(propertyItem)}
              >
                <AVIcon name='treeArrow'></AVIcon>
              </IconContainer>
              {renderPropGridField(propertyItem, parentItem)}
            </TreeRow>
            {propertyItem.expanded && (
              <div>
                {renderNestedItems(propertyItem.items, nestingLevel + 1, propertyItem)}
              </div>
            )}
          </div>
        ))}
      </div>
    )
  }, [inspectedItem, propertyItems, toggleExpand, renderPropGridField]);
  
  return (renderNestedItems())

}
