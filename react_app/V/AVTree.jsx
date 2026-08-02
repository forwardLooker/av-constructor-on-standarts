import React, { useCallback, useEffect, useState } from 'react';
import styled from 'styled-components';

import {UtilFunctions} from '../M/Fundamentals/10-UtilFunctions.js'

import { AVIcon } from './icons/AVIcon.jsx';

const TreeRow = styled.div`
      cursor: pointer;
      overflow: hidden;
      &:hover {
        background: #acbfd2;
      }
      &.selected {
        background: #686767;
        color: white;
        border-radius: 4px;
      }
    `;
const IconContainer = styled.div`
      width: 16px;
      display: flex;
      flex-shrink: 0;
      justify-content: center;
      &.expanded {
        transform: rotate(90deg);
        transition: transform .2s ease-in-out;
      }
    `;

export function AVTree(props) {
  const {
    className = '',
    items = [],
    expandAllRowsNestedLevel = 0,
    onItemSelectFunc = UtilFunctions.noop,
    onItemContextMenuFunc = UtilFunctions.noop,
    isRowsWithBorders = false,
  } = props;
  
  const [itemsCloned, setItemsCloned] = useState([]);
  let [selectedItem, setSelectedItem] = useState();
  
 const expandAllRowsByNestedLevel = useCallback((items, level) => {
    if (!items || level === 0) return;
    items.forEach(i => {
      i.expanded = true;
      expandAllRowsByNestedLevel(i.items, level - 1);
    })
  });
  
  const cloneAndPrepareItems = useCallback(() => {
    let itemsCloned = UtilFunctions.deepCloneArrayWithInnerRef(items);
    if (expandAllRowsNestedLevel > 0) {
      expandAllRowsByNestedLevel(itemsCloned, expandAllRowsNestedLevel);
    }
    setItemsCloned(itemsCloned)
  }, [items]);
  
  useEffect(() => {
    cloneAndPrepareItems()
  }, [items]);
    
  const toggleExpand = useCallback((i) => {
    i.expanded = !i.expanded;
    setItemsCloned([...itemsCloned]);
  }, [itemsCloned]);
  
  const toggleSelect = useCallback((e, newSelectedItem) => {
    if (selectedItem !== newSelectedItem) {
      if (selectedItem) {
        delete selectedItem.selected;
      }
      newSelectedItem.selected = true;
      setSelectedItem(newSelectedItem);
      const newSelectedItemOriginal = newSelectedItem._originalItemRef;
      onItemSelectFunc(newSelectedItemOriginal);
    }
  }, [selectedItem]);
  
  const onRowContextMenu = useCallback((e, newSelectedItem) => {
    const selectedItemOriginal = newSelectedItem._originalItemRef;
    onItemContextMenuFunc(e, selectedItemOriginal);
  });


  const renderNestedItems = useCallback((nestedItems, level) => {
    let items = itemsCloned || [];
    let nestingLevel = level || 0;
    if (UtilFunctions.notEmpty(nestedItems)) {
      items = nestedItems;
    }
    if (UtilFunctions.isEmpty(nestedItems) && nestingLevel > 0) {
      return '';
    }
    return (
      <div className={`_av-tree-root flex-1 col bg-tree ${nestingLevel > 0 ? 'margin-left-16' : ''} ${nestingLevel === 0 && className ? className : ''}`}>
        {items.map((i, idx) => {
          if (i.userHasNotRightsOnItem) {
            return null;
          }
          return (
            <div className="col" key={i.name || idx}>
              <TreeRow className={`row ${i.selected ? 'selected' : ''} ${isRowsWithBorders ? 'border' : ''}`}>
                <IconContainer className={`tree-row-expander ${i.expanded ? 'expanded' : ''} ${UtilFunctions.isEmpty(i.items) ? 'invisible' : ''}`}
                  onClick={() => toggleExpand(i)}
                >
                  <AVIcon name='treeArrow'></AVIcon>
                </IconContainer>
                {i.itemType && (
                  <div className="pad-0-2">
                    <AVIcon name={(i.itemType === 'domain') ? 'briefcase' : i.itemType === 'classFolder' ? 'folder' : 'fileDocument'}></AVIcon>
                  </div>)
                }
                <div
                  className="flex-1"
                  onClick={(e) => toggleSelect(e, i)}
                  onContextMenu={(e) => onRowContextMenu(e, i)}
                >{i.name}</div>
              </TreeRow>
              {i.expanded && (
                <div>
                  {renderNestedItems(i.items, nestingLevel + 1)}
                </div>
              )}
            </div>
          )
        })}
      </div>
    )
  }, [itemsCloned, toggleExpand, toggleSelect, onRowContextMenu])
    
  return (renderNestedItems())
}
