import React, { useEffect } from 'react';

import {AVItem} from './0-AVItem.js';

import {AVAuth} from "./1-av-host/AVAuth.jsx";
import {AVTree} from '../V/AVTree.jsx'
import {AVDomain} from './2-AVDomain.jsx';
import { AVClass } from './3-AVClass.jsx';
import {AVObjectDocument} from './4-AVObjectDocument.jsx';

import {AVButton} from "../V/AVButton.jsx";
import {AVLabel} from "../V/AVLabel.jsx";
import {AVContextMenu} from "../V/AVContextMenu.jsx";

import {Host} from '../M/1-Host.js';
import { AVIcon } from "../V/icons/AVIcon.jsx";
import {
  createBrowserRouter,
} from "react-router-dom";


function AVHost(props) {
  const {
    appRef = null, // Служит для незаметной перезагрузки Хоста со всеми роутами, полученными из специального Класса в System
    hostItem = null, // Начиная отсюда всё для инит ВК
    vkClass = null,
    config = null,
    itemFullScreenMode = false,
    children,
  } = props;

  [configState, setConfig] = useState(config || []); // то что отображается в дереве
  [fullOriginalConfig, setFullOriginalConfig] = useState([]);
  [selectedTreeItem, setSelectedTreeItem] = useState(vkClass);
  [selectedConfigItem, setSelectedConfigItem] = useState(null);
  
  [toCopyClass, setToCopyClass] = useState({
    toCopyClassReference: null,
    toCopyClassWithData: false,
  });
  
  [design, setDesign] = useState({
    designMode: false,
    $designObjectDocument: null,
  });
  
  [itemFullScreenModeState, setItemFullScreenMode] = useState(itemFullScreenMode);
  

  
  const onTreeItemSelect = async (item) => {
    // console.log('onTreeItemSelect:', e);
    if (item.itemType === 'class') {
      setSelectedTreeItem(this.Host.getClass(item.reference, item.name));
      setSelectedConfigItem(item)
    }
    if (item.itemType === 'domain') {
      setSelectedTreeItem(this.Host.getDomain(item.reference));
      setSelectedConfigItem(item)

    }
  }
  
   const onTreeItemContextMenu = async (e, item) => {
    e.preventDefault();
    if (item.id === 'system') {
      // return;
    }
    if (item.itemType === 'domain') {
      let menu = [
        'Создать вложенный класс',
        'Создать вложенный домен',
        'Создать вложенную папку',
        'Переименовать домен',
        'Переместить в дереве вверх',
        'Переместить в дереве вниз',
      ];
      if (item.id !== 'workspace' && item.id !== 'system') {
        menu.push('Удалить домен');
      };
      if (this.state.toCopyClassReference) {
        menu.push('Вставить скопированный класс');
      }
      const menuChoice = await this.showContextMenu(e, menu);
      if (menuChoice === 'Создать вложенный класс') {
        const className = await this.showDialog({ text: 'Введите название класса', inputLabel: 'name' });
        if (className) {
          const domain = this.Host.getDomain(item.reference);
          await domain.createClass(className);
          const config = await this.Host.getConfig();
          // this.setState({ config });
          setConfig(config)
        }
      }
      if (menuChoice === 'Создать вложенный домен') {
        const domainName = await this.showDialog({ text: 'Введите название домена', inputLabel: 'name' });
        if (domainName) {
          const domain = this.Host.getDomain(item.reference);
          await domain.createDomain(domainName);
          const config = await this.Host.getConfig();
          setConfig(config)
        }
      }
      if (menuChoice === 'Создать вложенную папку') {
        const folderName = await this.showDialog({ text: 'Введите название папки', inputLabel: 'name' });
        if (folderName) {
          const domain = this.Host.getDomain(item.reference);
          await domain.createFolderInConfig(folderName);
          const config = await this.Host.getConfig();
          setConfig(config)
        }
      }
      if (menuChoice === 'Переименовать домен') {
        const newDomainName = await this.showDialog({ text: 'Введите новое название домена', inputLabel: 'name', inputValue: item.name });
        if (newDomainName) {
          const domain = this.Host.getDomain(item.reference);
          await domain.renameDomain(newDomainName);
          const config = await this.Host.getConfig();
          setConfig(config)
        }
      }
      if (menuChoice === 'Переместить в дереве вверх') {
        const domain = this.Host.getDomain(item.reference);
        await domain.moveDomainUpInConfig();
        const config = await this.Host.getConfig();
        setConfig(config)
      }
      if (menuChoice === 'Переместить в дереве вниз') {
        const domain = this.Host.getDomain(item.reference);
        await domain.moveDomainDownInConfig();
        const config = await this.Host.getConfig();
        setConfig(config)
      }
      if (menuChoice === 'Удалить домен') {
        const ok = await this.showDialog({ text: `Хотите ли вы удалить домен ${item.name}?` });
        if (ok) {
          const domain = this.Host.getDomain(item.reference);
          await domain.deleteDomain();
          const config = await this.Host.getConfig();
          setConfig(config)
        }
      }
      if (menuChoice === 'Вставить скопированный класс') {
        const domain = this.Host.getDomain(item.reference);
        if (toCopyClass.toCopyClassWithData) {
          await domain.createClassCopyFromReferenceWithData(toCopyClass.toCopyClassReference);
        } else {
          await domain.createClassCopyFromReference(toCopyClass.toCopyClassReference);
        }
        const config = await this.Host.getConfig();
        // this.setState({
        //   config,
        //   toCopyClassReference: null,
        //   toCopyClassWithData: false
        // });
        setConfig(config);
        setToCopyClass({
          toCopyClassReference: null,
          toCopyClassWithData: false,
        });

      }

    } else if (item.itemType === 'class') {
      const menuChoice = await this.showContextMenu(e, [
        'Переименовать класс',
        'Копировать класс',
        'Копировать класс и данные',
        'Отобразить внутри папки',
        'Переместить в дереве вверх',
        'Переместить в дереве вниз',
        'Удалить класс'
      ]);
      if (menuChoice === 'Переименовать класс') {
        const newClassName = await this.showDialog({ text: 'Введите новое название класса', inputLabel: 'name', inputValue: item.name });
        if (newClassName) {
          const classItem = this.Host.getClass(item.reference);
          await classItem.renameClass(newClassName);
          const config = await this.Host.getConfig();
          setConfig(config);
        }
      }
      if (menuChoice === 'Удалить класс') {
        const ok = await this.showDialog({ text: `Хотите ли вы удалить класс ${item.name}?` });
        if (ok) {
          const classItem = this.Host.getClass(item.reference);
          await classItem.deleteClass();
          const config = await this.Host.getConfig();
          setConfig(config);
        }
      }
      if (menuChoice === 'Копировать класс') {
        setToCopyClass({
          toCopyClassReference: item.reference,
          toCopyClassWithData: false,
        });

      }
      if (menuChoice === 'Копировать класс и данные') {
        setToCopyClass({
          toCopyClassReference: item.reference,
          toCopyClassWithData: true,
        });

      }
      if (menuChoice === 'Отобразить внутри папки') {
        const folderName = await this.showDialog({ text: 'Введите название папки', inputLabel: 'name' });
        if (folderName) {
          const classItem = this.Host.getClass(item.reference);
          await classItem.moveClassInFolderInConfig(folderName);
          const config = await this.Host.getConfig();
          setConfig(config);
        }
      }
      if (menuChoice === 'Переместить в дереве вверх') {
        const classItem = this.Host.getClass(item.reference);
        await classItem.moveClassUpInConfig();
        const config = await this.Host.getConfig();
        setConfig(config);
      }
      if (menuChoice === 'Переместить в дереве вниз') {
        const classItem = this.Host.getClass(item.reference);
        await classItem.moveClassDownInConfig();
        const config = await this.Host.getConfig();
        setConfig(config);
      }
    }
    if (item.itemType === 'classFolder') {
      const menuChoice = await this.showContextMenu(e, [
        'Переименовать папку',
        'Расформировать папку',
        'Переместить в дереве вверх',
        'Переместить в дереве вниз',
      ]);
      if (menuChoice === 'Переименовать папку') {
        const newFolderName = await this.showDialog({ text: 'Введите новое название папки', inputLabel: 'name', inputValue: item.name });
        if (newFolderName) {
          const domain = this.Host.getDomain(null, item.domainId); //TODO у айтема папки должен быть референс на домен, а не только id
          await domain.renameFolderInConfig(item.name, newFolderName);
          const config = await this.Host.getConfig();
          setConfig(config);
        }
      }
      if (menuChoice === 'Расформировать папку') {
        const ok = await this.showDialog({ text: `Хотите ли вы расформировать папку ${item.name}?` });
        if (ok) {
          const domain = this.Host.getDomain(null, item.domainId); //TODO у айтема папки должен быть референс на домен, а не только id
          await domain.disbandFolderInConfig(item.name);
          const config = await this.Host.getConfig();
          setConfig(config);
        }
      }
      if (menuChoice === 'Переместить в дереве вверх') {
        const domain = this.Host.getDomain(null, item.domainId);
        await domain.moveFolderUpInConfig(item.name);
        const config = await this.Host.getConfig();
        setConfig(config);
      }
      if (menuChoice === 'Переместить в дереве вниз') {
        const domain = this.Host.getDomain(null, item.domainId);
        await domain.moveFolderDownInConfig(item.name);
        const config = await this.Host.getConfig();
        setConfig(config);
      }

    }
  }


  
  const checkForRightsOnItems = (configItems = [], userObj) => {
    configItems.forEach(i => {
      const itemGrantedToUser = userObj.itemsGranted?.find(item => item.name === i.name);
      if (!(itemGrantedToUser && (!itemGrantedToUser.id || itemGrantedToUser.id === i.id))) {
        i.userHasNotRightsOnItem = true;
      }
      checkForRightsOnItems(i.items, userObj);
    })

  }

  
  useEffect(async () => {
    console.log('AVHost componentDidMount, props:', props);
    if (!appRef.state.router && !window.vk_app) {
      const config = await this.Host.getConfig(); // Чтобы получить роуты требуется на Хосте сначала Конфиг
      console.log('without router config loaded, config:', config);
      const classItemRoutes = this.Host.getClassByName('Роуты');
      const routesArr = await classItemRoutes.getObjectDocuments();
      console.log('routes loaded, ObjectDocuments:', routesArr);
      let routesConfigArr = [
        {
          path: "/",
          element: <AVHost appRef={appRef}></AVHost>,
        },
      ];
      routesArr.forEach(async routeObjDoc => {
        routesConfigArr.push({
          path: routeObjDoc.routeRelativePath,
          // element: <div>{routeObjDoc.routeRelativePath}</div>
          element: (
            <AVHost appRef={appRef}>
              <AVObjectDocument
                objectDocumentPath={routeObjDoc.targetObjectDocumentPath}
                noOkCancelPanel
              ></AVObjectDocument>
            </AVHost>),
          children: [
            {
              path: '*', element: (
                <AVHost appRef={appRef}>
                  <AVObjectDocument
                    objectDocumentPath={routeObjDoc.targetObjectDocumentPath}
                    noOkCancelPanel
                  ></AVObjectDocument>
                </AVHost>
              ),
            }
          ]
        })
      });

      routesConfigArr.push({
        path: "*",
        element: <AVHost appRef={appRef}></AVHost>,
      });

      appRef.setState({
        router: createBrowserRouter(routesConfigArr)
      }, () => {
        console.log('router set on App Component, router:', appRef.state.router);
      })
    } else {
      let config = props.config;

      if (!config) {
        config = await this.Host.getConfig();
      }

      if (this.user && (this.user.email !== 'arta.vision.constructor@gmail.com')) { //admin
        const usersClass = this.Host.getClassByName('Пользователи');
        const usersArr = await usersClass.getObjectDocuments();
        const userObj = usersArr.find(o => o.uid === this.user.uid);

        checkForRightsOnItems(config, userObj);
        console.log('config transformed by checkForRightsOnItems, config:', config);
      }
      // this.setState({ config }, () => {
      //   console.log('config set on AvHost, config:', this.state.config)
      // });
      setConfig(config, () => {
        console.log('config set on AvHost, config:', this.state.config)
      })

      // Загрузка объектов которые нужно сразу загрузить, для рендеринга
      const domainItemsWithInstantClassesToLoad = this.findDeepObjInItemsArrBy({ name: (name) => name.includes('сразу'), itemType: 'domain' }, { items: config });
      console.log('from config, domainItemsWithInstantClassesToLoad:', domainItemsWithInstantClassesToLoad);
      if (domainItemsWithInstantClassesToLoad.length > 0) {
        domainItemsWithInstantClassesToLoad.forEach(d => {
          d.items?.forEach(i => {
            this.Host.preloadObjectDocumentsByClassReference(i.reference);
          })
        })
      }

      // Код напоминаний загрузка времени строка 19:00
      const reqClass = this.Host.getClassByName('Требования');
      const reqObjDocs = await reqClass.getObjectDocuments();
      const reqObjDocsWithReminder = reqObjDocs.filter(obj => obj['Напоминание']);
      if (reqObjDocsWithReminder.length > 0) {
        reqObjDocsWithReminder.forEach(remObj => {
          const date = new Date();
          const hours = date.getHours();
          const minutes = date.getMinutes();

          const timerStr = remObj['Напоминание'];
          const timerHours = timerStr.split(':')[0];
          const timerMinutes = timerStr.split(':')[1];

          const diffHours = timerHours - hours;
          const diffMinutes = timerMinutes - minutes;
          if (diffHours > 0 || (diffHours === 0 && diffMinutes > 0)) {
            const diffHoursInMs = diffHours * 60 * 60 * 1000;
            const diffMinutesInMs = diffMinutes * 60 * 1000;
            let distanceInMs;
            if (diffMinutes > 0) {
              distanceInMs = diffHoursInMs + diffMinutesInMs;
            } else {
              distanceInMs = diffHoursInMs - diffMinutesInMs;
            }
            setTimeout(() => {
              this.showDialog({ text: remObj['Название'] });
            }, distanceInMs)
          }
        })
      }

      window.document.addEventListener('keydown', e => {
        if (e.key === 'F7') {
          e.preventDefault();
          setItemFullScreenMode(!itemFullScreenModeState)
        }
      });
    }

  }, [])
  
  
  const renderHeader = () => {
    if (itemFullScreenModeState) {
      return null
    }
    return (
      <div className="_host-header row space-between pad-0-1dot5em height-10vh">
        <div className="row align-center">
          <div className="pad-0-4">
            {/* <AVIcon name=""></AVIcon> */}
          </div>
          <h3 className='margin-left-8'>Хост</h3>
        </div>
        {this.user && !window.vk_app && (
          <div className="col align-center justify-center">
            <div>{this.user?.email}</div>
            <AVButton onClick={() => this.auth.signOut()}>Выйти</AVButton>
          </div>
        )}
      </div>
    )
  }
  
  const renderMain = () => {
    return (
      <div className="flex-1 row">
        {this._renderLeftSidebar()}
        <div className={`_av-item-view pos-rel flex-1 col ${this.state.itemFullScreenMode ? '' : 'pad-8 border'} scroll-y`}>
          {selectedTreeItem?.itemType === 'class' ?
            (<AVClass classItem={selectedTreeItem}
              itemFullScreenMode={itemFullScreenModeState}
              onChangeFunc={async classItem => {
              }}
            ></AVClass>) : ''}
          {selectedTreeItem?.itemType === 'domain' ?
            (<AVDomain domainItem={selectedTreeItem} selectedConfigItem={selectedConfigItem}></AVDomain>) : ''}
        </div>
      </div>
    )
  }
  
  const renderLeftSidebar = () => {
    if (itemFullScreenModeState) {
      return null
    }
    return (
      <div className="_host-left-sidebar col font-size-14px pad-8 bg-tree border width-20prc height-90vh scroll-y">
        {design.designMode && this._renderInstrumentPanel()}
        {!design.designMode && (
          <AVTree
            items={configState}
            expandAllRowsNestedLevel={3}
            onItemSelectFunc={onTreeItemSelect}
            onItemContextMenuFunc={onTreeItemContextMenu}
          ></AVTree>
        )}
        {configState[0]?.userHasNotRightsOnItem && configState[1]?.userHasNotRightsOnItem && (
          <span>Нет прав доступа на ресурсы. Запросите права +7(915)597-86-01 Анвар Хакимов</span>
        )}
      </div>
    )
  }
  
  const renderInstrumentPanel = () => {
    return (
      <div className="col">
        <div
          className="border pad-4"
          draggable="true"
          onDragStart={(e) => design.$designObjectDocument.dragstart(
            e,
            {
              designDragElement: { viewItemType: 'space div' },
              designDragElementOrigin: 'instrument panel'
            }
          )}
        >
          space div
        </div>
        <div
          className="border pad-4"
          draggable="true"
          onDragStart={(e) => design.$designObjectDocument.dragstart(
            e,
            {
              designDragElement: { viewItemType: 'label', label: 'label' },
              designDragElementOrigin: 'instrument panel'
            }
          )}
        >
          label
        </div>
        <div
          className="border pad-4"
          draggable="true"
          onDragStart={(e) => design.$designObjectDocument.dragstart(
            e,
            {
              designDragElement: { viewItemType: 'button', label: 'button' },
              designDragElementOrigin: 'instrument panel'
            }
          )}
        >
          button
        </div>
        <div
          className="border pad-4"
          draggable="true"
          onDragStart={(e) => design.$designObjectDocument.dragstart(
            e,
            {
              designDragElement: { viewItemType: 'vk-button', label: 'vk-button' },
              designDragElementOrigin: 'instrument panel'
            }
          )}
        >
          vk-button
        </div>
        <div
          className="border pad-4"
          draggable="true"
          onDragStart={(e) => design.$designObjectDocument.dragstart(
            e,
            {
              designDragElement: { viewItemType: 'vk-tool-button', label: 'vk-tool-button' },
              designDragElementOrigin: 'instrument panel'
            }
          )}
        >
          vk-tool-button
        </div>
        <div
          className="border pad-4"
          draggable="true"
          onDragStart={(e) => design.$designObjectDocument.dragstart(
            e,
            {
              designDragElement: { viewItemType: 'vk-cell-button', label: 'vk-cell-button' },
              designDragElementOrigin: 'instrument panel'
            }
          )}
        >
          vk-cell-button
        </div>
        <div
          className="border pad-4"
          draggable="true"
          onDragStart={(e) => design.$designObjectDocument.dragstart(
            e,
            {
              designDragElement: { viewItemType: 'vk-icon-button', label: 'vk-icon-button' },
              designDragElementOrigin: 'instrument panel'
            }
          )}
        >
          vk-icon-button
        </div>

        <div
          className="border pad-4"
          draggable="true"
          onDragStart={(e) => design.$designObjectDocument.dragstart(
            e,
            {
              designDragElement: { viewItemType: 'vk-subnavigation-button', label: 'vk-subnavigation-button' },
              designDragElementOrigin: 'instrument panel'
            }
          )}
        >
          vk-subnavigation-button
        </div>


        <div
          className="border pad-4"
          draggable="true"
          onDragStart={(e) => design.$designObjectDocument.dragstart(
            e,
            {
              designDragElement: {
                viewItemType: 'tabs',
                items: [
                  {
                    viewItemType: 'tab',
                    label: 'tab 1',
                    items: [{
                      viewItemType: 'vertical-layout',
                      items: [{
                        viewItemType: 'space div'
                      }]
                    }]
                  }
                ]
              },
              designDragElementOrigin: 'instrument panel'
            }
          )}
        >
          tabs
        </div>
        <div
          className="border pad-4"
          draggable="true"
          onDragStart={(e) => design.$designObjectDocument.dragstart(
            e,
            {
              designDragElement: { viewItemType: 'icon', name: 'globe' },
              designDragElementOrigin: 'instrument panel'
            }
          )}
        >
          icon
        </div>
        <div
          className="border pad-4"
          draggable="true"
          onDragStart={(e) => design.$designObjectDocument.dragstart(
            e,
            {
              designDragElement: { viewItemType: 'gazprombank progress bar' },
              designDragElementOrigin: 'instrument panel'
            }
          )}
        >
          gazprombank progress bar
        </div>
        <div
          className="border pad-4"
          draggable="true"
          onDragStart={(e) => design.$designObjectDocument.dragstart(
            e,
            {
              designDragElement: { viewItemType: 'gazprombank progress bar page2' },
              designDragElementOrigin: 'instrument panel'
            }
          )}
        >
          gazprombank progress bar page2
        </div>
        <div
          className="border pad-4"
          draggable="true"
          onDragStart={(e) => design.$designObjectDocument.dragstart(
            e,
            {
              designDragElement: { viewItemType: 'gazprombank progress bar page3' },
              designDragElementOrigin: 'instrument panel'
            }
          )}
        >
          gazprombank progress bar page3
        </div>
        <div
          className="border pad-4"
          draggable="true"
          onDragStart={(e) => design.$designObjectDocument.dragstart(
            e,
            {
              designDragElement: { viewItemType: 'gazprombank progress bar page4' },
              designDragElementOrigin: 'instrument panel'
            }
          )}
        >
          gazprombank progress bar page4
        </div>

        <div
          className="border pad-4"
          draggable="true"
          onDragStart={(e) => design.$designObjectDocument.dragstart(
            e,
            {
              designDragElement: { viewItemType: 'gazprombank change credit parameters' },
              designDragElementOrigin: 'instrument panel'
            }
          )}
        >
          gazprombank change credit parameters
        </div>
        <div
          className="border pad-4"
          draggable="true"
          onDragStart={(e) => design.$designObjectDocument.dragstart(
            e,
            {
              designDragElement: { viewItemType: 'gazprombank carusel banners' },
              designDragElementOrigin: 'instrument panel'
            }
          )}
        >
          gazprombank carusel banners
        </div>
      </div>
    )
  }

  const renderDialog = () => {
    return (
      <div className="pos-fixed trbl-0 row justify-center align-center z-index-100000 bg-transparent-45">
        <div style={{ minWidth: '400px', minHeight: '300px' }} className="pos-rel bg-white border-radius-12px">
          <div className='pad-10'>{this.state.dialogText}</div>
          {this.state.dialogContent && this.state.dialogContent()}
          {this.state.dialogInputLabel && (
            <div className='row'>
              <AVLabel>{this.state.dialogInputLabel}</AVLabel>
              <textarea
                className='flex-1'
                rows={8}
                value={this.state.dialogInputValue}
                onChange={e => this.setState({ dialogInputValue: e.target.value })}>
              </textarea>
            </div>
          )}
          {this.state.dialogItemTreeStructure && (
            <AVTree
              className="max-height-90vh scroll-y"
              items={this.state.dialogItemTreeStructure.items}
              expandAllRowsNestedLevel={1}
              onItemSelectFunc={(item) => this.setState({ dialogInputValue: item })}
            ></AVTree>
          )}
          <div className={`${(this.state.dialogContent || this.state.dialogItemTreeStructure) ? '' : 'pos-abs rb-0'}  row justify-end`}>
            <AVButton onClick={this._dialogSubmitted}>OK</AVButton>
            <AVButton onClick={this._dialogCanceled}>Отмена</AVButton>
          </div>
        </div>
      </div>
    )
  }
  
  const renderDialog2 = () => {
    return (
      <div className="pos-fixed trbl-0 row justify-center align-center z-index-1000000 bg-transparent-45">
        <div style={{ minWidth: '400px', minHeight: '300px' }} className="pos-rel bg-white border-radius-12px">
          <div className='pad-10'>{this.state.dialogText2}</div>
          {this.state.dialogContent2 && this.state.dialogContent2()}
          {this.state.dialogInputLabel2 && (
            <div className='row'>
              <AVLabel>{this.state.dialogInputLabel2}</AVLabel>
              <textarea
                className='flex-1'
                rows={8}
                value={this.state.dialogInputValue2}
                onChange={e => this.setState({ dialogInputValue2: e.target.value })}>
              </textarea>
            </div>
          )}
          {this.state.dialogItemTreeStructure2 && (
            <AVTree
              className="max-height-90vh scroll-y"
              items={this.state.dialogItemTreeStructure2.items}
              expandAllRowsNestedLevel={1}
              onItemSelectFunc={(item) => this.setState({ dialogInputValue2: item })}
            ></AVTree>
          )}
          <div className={`${(this.state.dialogContent2 || this.state.dialogItemTreeStructure2) ? '' : 'pos-abs rb-0'}  row justify-end`}>
            <AVButton onClick={this._dialog2Submitted}>OK</AVButton>
            <AVButton onClick={this._dialog2Canceled}>Отмена</AVButton>
          </div>
        </div>
      </div>
    )
  }

  const renderCustomPopup = () => {
    return (
      <div className='pos-fixed trl-0 z-index-1000'>{this.state.customPopupContent}</div>
    )
  }
  
  const renderContextMenu = () => {
    return (
      <AVContextMenu
        items={this.state.contextMenuItems}
        contextMenuEvent={this.state.contextMenuEvent}
        onItemSelectFunc={item => {
          const resolveFunc = this.state._contextMenuResolveFunc;
          this.setState({
            isContextMenuOpened: false,
            contextMenuItems: [],
            contextMenuEvent: null,
            _contextMenuResolveFunc: null
          });
          resolveFunc(item)
        }}
      ></AVContextMenu>
    )
  }





  
  if (!appRef.state.router && !window.vk_app) {
    return null
  }
  return (
    <div className="_av-host-root flex-1 col">
      {!children && this._renderHeader()}
      {!children && (
        <div className={`flex-1 row ${itemFullScreenModeState ? '' : 'border'}`}>
          {(this.user || window.vk_app) ? this._renderMain() : <AVAuth onAuthMadeFunc={async (userObj) => {
            const config = await this.Host.getConfig();
            if (this.user.email !== 'arta.vision.constructor@gmail.com') { //admin
              this.checkForRightsOnItems(config, userObj);
            }
            setConfig(config);
            setSelectedTreeItem(null);
            setSelectedConfigItem(null);
            // this.setState({ config, selectedTreeItem: null, selectedConfigItem: null });
          }}></AVAuth>}
        </div>
      )}
      {children}
      {this?.state?.isDialogOpened && this._renderDialog()}
      {this?.state?.isDialogOpened2 && this._renderDialog2()}
      {this?.state?.isContextMenuOpened && this._renderContextMenu()}
      {this?.state?.isCustomPopupOpened && this._renderCustomPopup()}
    </div>
  )

}
export class AVHost extends AVItem {
  static defaultProps = {
    appRef: null, // Служит для незаметной перезагрузки Хоста со всеми роутами, полученными из специального Класса в System
    
    hostItem: null, // Начиная отсюда всё для инит ВК
    vkClass: null,
    config: null,
    itemFullScreenMode: false
    
  }

  state = {
    config: this.props.config || [], // то что отображается в дереве
    fullOriginalConfig: [],
    selectedTreeItem: this.props.vkClass || null,
    selectedConfigItem: null,

    isDialogOpened: false,
    dialogText: '',
    dialogInputLabel: '',
    dialogInputValue: '',
    dialogContent: this.noop,
    _dialogResolveFunc: null,

    dialogItemTreeStructure: null,

    isContextMenuOpened: false,
    contextMenuItems: [],
    contextMenuEvent: null,
    _contextMenuResolveFunc: null,

    toCopyClassReference: null,
    toCopyClassWithData: false,

    designMode: false,
    $designObjectDocument: null,
    
    itemFullScreenMode: this.props.itemFullScreenMode || false,
    
    isCustomPopupOpened: false,
    customPopupContent: null,
    _customPopupResolveFunc: null,
  }
  
  divInDivFieldItemCopy; //AVObjectDocument
  divInDivItemsCopy; 
  
  divInDivInnerItemCopy; //d
  
  constructor(props) {
    super(props);
    if (window.vk_app) {
      this.props.hostItem.$hostElement = this;
      AVItem.Host = this.props.hostItem;
    } else {
      AVItem.Host = new Host(this);
    }
  }
  
  //render
  
  async componentDidMount() {
    console.log('AVHost componentDidMount, props:', this.props);
    if (!this.props.appRef.state.router && !window.vk_app) {
      const config = await this.Host.getConfig(); // Чтобы получить роуты требуется на Хосте сначала Конфиг
      console.log('without router config loaded, config:', config);
      const classItemRoutes = this.Host.getClassByName('Роуты');
      const routesArr = await classItemRoutes.getObjectDocuments();
      console.log('routes loaded, ObjectDocuments:', routesArr);
      let routesConfigArr = [
        {
          path: "/",
          element: <AVHost appRef={this.props.appRef}></AVHost>,
        },
      ];
      routesArr.forEach(async routeObjDoc => {
        // const classItem = this.Host.getClassByPath(routeObjDoc.targetClassPath);
        // const fieldDescriptors = await classItem.getFieldDescriptors();
        // const objectDocument = this.Host.getObjectDocumentByPath(routeObjDoc.targetObjectDocumentPath);
        // await objectDocument.getData();
        routesConfigArr.push({
          path: routeObjDoc.routeRelativePath,
          // element: <div>{routeObjDoc.routeRelativePath}</div>
          element: (
            <AVHost appRef={this.props.appRef}>
              <AVObjectDocument
                objectDocumentPath={routeObjDoc.targetObjectDocumentPath}
                noOkCancelPanel
              ></AVObjectDocument>
            </AVHost>),
          children: [
            {
              path: '*', element: (
                <AVHost appRef={this.props.appRef}>
                  <AVObjectDocument
                    objectDocumentPath={routeObjDoc.targetObjectDocumentPath}
                    noOkCancelPanel
                  ></AVObjectDocument>
                </AVHost>
              ),
            }
          ]
        })
      });
      
      routesConfigArr.push({
        path: "*",
        element: <AVHost appRef={this.props.appRef}></AVHost>,
      });
      
      this.props.appRef.setState({
        router: createBrowserRouter(routesConfigArr)
      }, () => {
        console.log('router set on App Component, router:', this.props.appRef.state.router);
      })
    } else {
      let config = this.props.config;
      // if (window.vk_app) {
      //   const vkClass = this.Host.getClassByPath('Domains/workspace/Domains/T4mhHKJGircmevLZbBHm/Classes/z3A9B1SghE3xHKzStVth');
      //   const [c] = await Promise.all([this.Host.getConfig.bind(this.Host)(), vkClass.getFieldDescriptors.bind(vkClass)(), vkClass.getObjectDocuments.bind(vkClass)()]);
      //   this.setState({ selectedTreeItem: vkClass, itemFullScreenMode: true });
      //   config = c;
      // }
      
      if (!config) {
        config = await this.Host.getConfig();
      }
      
      
      if (window.vk_app) {
        // const vkUserClass = this.Host.getClassByName('Пользователь');
        // const vkUserObjDocs = await vkUserClass.getObjectDocuments();
        // console.log('Загрузка класса данных Пользователь vkUserObjDocs:', vkUserObjDocs);
        // if (vkUserObjDocs.length === 0 && this.Host.vkUser) {
        //   console.log('Создание объекта Пользователь в базе this.Host.vkUser:', this.Host.vkUser);
        //   vkUserClass.createObjectDocument({ ...this.Host.vkUser, name: this.Host.vkUser.first_name + ' ' + this.Host.vkUser.last_name, vkId: this.Host.vkUser.id })
        // }
        
        // // Загрузка Друзей в базу данных
        // const vkFriendsClass = this.Host.getClassByName('Друзья');
        // const vkFriendsObjDocs = await vkUserClass.getObjectDocuments();
        
        // const systemLogClass = this.Host.getClassByName('Системный log');
        // const systemLogObjDocs = await systemLogClass.getObjectDocuments();
        // if (systemLogObjDocs.some(o => o.name === 'Друзья загружены')) {
        //   this._friendsLoaded = true;
        //   console.log('Дрзуья загружены Лог успешно найден');
        // }
        // if (!this._friendsLoaded) {
        //   this._friendsLoaded = true;
        //   await this.vkBridge.send('VKWebAppGetAuthToken', {
        //     app_id: 54509391,
        //     scope: 'friends,status'
        //   })
        //     .then(async (data) => {
        //       if (data.access_token) {
        //         // Ключ доступа пользователя получен
        //         const friendsList = await this.vkBridge.send('VKWebAppCallAPIMethod', {
        //           method: 'friends.get',
        //           params: {
        //             v: '5.131',
        //             access_token: data.access_token,
        //             fields: 'bdate,can_post,can_see_all_posts,can_write_private_message,city,contacts,country,domain,education,has_mobile,timezone,last_seen,nickname,online,photo_100,photo_200_orig,photo_50,photo_id,relation,sex,status,universities'
        //           }
        //         });
        //         console.log('vk friends.get', friendsList);
        //         friendsList.response.items.map(vkFrObj => ({
        //           bdate: vkFrObj.bdate || '',
        //           can_post: vkFrObj.can_post || '',
        //           can_see_all_posts: vkFrObj.can_see_all_posts || '',
        //           can_write_private_message: vkFrObj.can_write_private_message || '',
        //           city: vkFrObj.city || '',
        //           contacts: vkFrObj.contacts || '',
        //           country: vkFrObj.country || '',
        //           domain: vkFrObj.domain || '',
        //           education: vkFrObj.education || '',
        //           has_mobile: vkFrObj.has_mobile || '',
        //           timezone: vkFrObj.timezone || '',
        //           last_seen: vkFrObj.last_seen || '',
        //           nickname: vkFrObj.nickname || '',
        //           online: vkFrObj.online || '',
        //           photo_100: vkFrObj.photo_100 || '',
        //           photo_200_orig: vkFrObj.photo_200_orig || '',
        //           photo_50: vkFrObj.photo_50 || '',
        //           photo_id: vkFrObj.photo_id || '',
        //           relation: vkFrObj.relation || '',
        //           sex: vkFrObj.sex || '',
        //           status: vkFrObj.status || '',
        //           universities: vkFrObj.universities || '',

        //           'Название': `День рождения: ${vkFrObj.first_name} ${vkFrObj.last_name}`,
        //           first_name: vkFrObj.first_name || '',
        //           last_name: vkFrObj.last_name || '',
        //           vkId: vkFrObj.id,
        //         })).forEach(frObj => {
        //           let findedFriend = vkFriendsObjDocs.find(obj => obj.vkId === frObj.vkId);
        //           if (!findedFriend) {
        //             vkFriendsClass.createObjectDocument(frObj)
        //           } else {
        //             if (findedFriend.bdate !== frObj.bdate) {
        //               console.log('Обнаружен объект в классе Друзья для обновления bdate', findedFriend);
        //               const objDocItem = this.Host.getObjectDocumentByReference(findedFriend.reference);
        //               objDocItem.saveData({ bdate: frObj.bdate });
        //             }
        //           }
        //         });
        //         const systemLogClass = this.Host.getClassByName('Системный log');
        //         systemLogClass.createObjectDocument({ name: 'Друзья загружены' });
        //       }
        //     })
        //     .catch((error) => {
        //       // Ошибка
        //       console.log(error);
        //     });
        // }
      }
      
      if (this.user && (this.user.email !== 'arta.vision.constructor@gmail.com')) { //admin
        const usersClass = this.Host.getClassByName('Пользователи');
        const usersArr = await usersClass.getObjectDocuments();
        const userObj = usersArr.find(o => o.uid === this.user.uid);
        
        this.checkForRightsOnItems(config, userObj);
        console.log('config transformed by checkForRightsOnItems, config:', config);
      }
      this.setState({ config }, () => {
        console.log('config set on AvHost, config:', this.state.config)
      });

      // Загрузка объектов которые нужно сразу загрузить, для рендеринга
      const domainItemsWithInstantClassesToLoad = this.findDeepObjInItemsArrBy({ name: (name) => name.includes('сразу'), itemType: 'domain' }, { items: config });
      console.log('from config, domainItemsWithInstantClassesToLoad:', domainItemsWithInstantClassesToLoad);
      if (domainItemsWithInstantClassesToLoad.length > 0) {
        domainItemsWithInstantClassesToLoad.forEach(d => {
          d.items?.forEach(i => {
            this.Host.preloadObjectDocumentsByClassReference(i.reference);
          })
        })
      }
      
      // Код напоминаний загрузка времени строка 19:00
      const reqClass = this.Host.getClassByName('Требования');
      const reqObjDocs = await reqClass.getObjectDocuments();
      const reqObjDocsWithReminder = reqObjDocs.filter(obj => obj['Напоминание']);
      if (reqObjDocsWithReminder.length > 0) {
        reqObjDocsWithReminder.forEach(remObj => {
          const date = new Date();
          const hours = date.getHours();
          const minutes = date.getMinutes();

          const timerStr = remObj['Напоминание'];
          const timerHours = timerStr.split(':')[0];
          const timerMinutes = timerStr.split(':')[1];

          const diffHours = timerHours - hours;
          const diffMinutes = timerMinutes - minutes;
          if (diffHours > 0 || (diffHours === 0 && diffMinutes > 0)) {
            const diffHoursInMs = diffHours * 60 * 60 * 1000;
            const diffMinutesInMs = diffMinutes * 60 * 1000;
            let distanceInMs;
            if (diffMinutes > 0) {
              distanceInMs = diffHoursInMs + diffMinutesInMs;
            } else {
              distanceInMs = diffHoursInMs - diffMinutesInMs;
            }
            setTimeout(() => {
              this.showDialog({ text: remObj['Название'] });
            }, distanceInMs)
          }
        })
      }

      // const bodyElem = window.document.getElementsByTagName('body');
      // console.log('bodyElem', bodyElem);
      window.document.addEventListener('keydown', e => {
        // console.log('didMountKeyDown', e);
        if (e.key === 'F7') {
          e.preventDefault();
          this.setState(state => ({ itemFullScreenMode: !state.itemFullScreenMode }));
        }
      });
      // bodyElem.focus();
      
      // if (window.vk_app) {
      //   const vkClass = this.Host.getClassByName('vk main');
      //   this.setState({ selectedTreeItem: vkClass, itemFullScreenMode: true });
      // }
    }
  }
  
  checkForRightsOnItems = (configItems = [], userObj) => {
    configItems.forEach(i => {
      const itemGrantedToUser = userObj.itemsGranted?.find(item => item.name === i.name);
      if (!(itemGrantedToUser && (!itemGrantedToUser.id || itemGrantedToUser.id === i.id))) {
        i.userHasNotRightsOnItem = true;
      }
      this.checkForRightsOnItems(i.items, userObj);
    })

  }

  render() {
    if (!this.props.appRef.state.router && !window.vk_app) {
      return null
    }
    return (
      <div className="_av-host-root flex-1 col">
        {!this.props.children && this._renderHeader()}
        {!this.props.children && (
          <div className={`flex-1 row ${this.state.itemFullScreenMode ? '' : 'border'}`}>
            {(this.user || window.vk_app) ? this._renderMain() : <AVAuth onAuthMadeFunc={async (userObj) => {
              const config = await this.Host.getConfig();
              if (this.user.email !== 'arta.vision.constructor@gmail.com') { //admin
                this.checkForRightsOnItems(config, userObj);
              }
              this.setState({ config, selectedTreeItem: null, selectedConfigItem: null });
            }}></AVAuth>}
          </div>
        )}
        {this.props.children}
        {this.state.isDialogOpened && this._renderDialog()}
        {this.state.isDialogOpened2 && this._renderDialog2()}
        {this.state.isContextMenuOpened && this._renderContextMenu()}
        {this.state.isCustomPopupOpened && this._renderCustomPopup()}
      </div>
    )
  }

  _renderHeader() {
    if (this.state.itemFullScreenMode) {
      return null
    }
    return (
      <div className="_host-header row space-between pad-0-1dot5em height-10vh">
        <div className="row align-center">
          <div className="pad-0-4">
            {/* <AVIcon name=""></AVIcon> */}
          </div>
          <h3 className='margin-left-8'>Хост</h3>
        </div>
        {this.user && !window.vk_app && (
          <div className="col align-center justify-center">
            <div>{this.user?.email}</div>
            <AVButton onClick={() => this.auth.signOut()}>Выйти</AVButton>
          </div>
        )}
      </div>
    )
  }

  _renderMain() {
    return (
      <div className="flex-1 row">
        {this._renderLeftSidebar()}
        <div className={`_av-item-view pos-rel flex-1 col ${this.state.itemFullScreenMode ? '' : 'pad-8 border'} scroll-y`}>
          {this.state.selectedTreeItem?.itemType === 'class' ?
            (<AVClass classItem={this.state.selectedTreeItem}
              itemFullScreenMode={this.state.itemFullScreenMode}
              onChangeFunc={async classItem => {
              }}
            ></AVClass>) : ''}
          {this.state.selectedTreeItem?.itemType === 'domain' ?
            (<AVDomain domainItem={this.state.selectedTreeItem} selectedConfigItem={this.state.selectedConfigItem}></AVDomain>)  : ''}
        </div>
      </div>
    )
  }

  _renderLeftSidebar() {
    if (this.state.itemFullScreenMode) {
      return null
    }
    return (
      <div className="_host-left-sidebar col font-size-14px pad-8 bg-tree border width-20prc height-90vh scroll-y">
        {this.state.designMode && this._renderInstrumentPanel()}
        {!this.state.designMode && (
          <AVTree
            items={this.state.config}
            expandAllRowsNestedLevel={3}
            onItemSelectFunc={this._onTreeItemSelect}
            onItemContextMenuFunc={this._onTreeItemContextMenu}
          ></AVTree>
        )}
        {this.state.config[0]?.userHasNotRightsOnItem && this.state.config[1]?.userHasNotRightsOnItem && (
          <span>Нет прав доступа на ресурсы. Запросите права +7(915)597-86-01 Анвар Хакимов</span>
        )}
      </div>
    )
  }
  
  _renderInstrumentPanel() {
    return (
        <div className="col">
          <div
              className="border pad-4"
              draggable="true"
              onDragStart={(e) => this.state.$designObjectDocument.dragstart(
                  e,
                  {
                    designDragElement: {viewItemType: 'space div'},
                    designDragElementOrigin: 'instrument panel'
                  }
              )}
          >
            space div
          </div>
          <div
              className="border pad-4"
              draggable="true"
              onDragStart={(e) => this.state.$designObjectDocument.dragstart(
                  e,
                  {
                    designDragElement: {viewItemType: 'label', label: 'label'},
                    designDragElementOrigin: 'instrument panel'
                  }
              )}
          >
            label
          </div>
          <div
              className="border pad-4"
              draggable="true"
              onDragStart={(e) => this.state.$designObjectDocument.dragstart(
                  e,
                  {
                      designDragElement: {viewItemType: 'button', label: 'button'},
                      designDragElementOrigin: 'instrument panel'
                  }
              )}
          >
            button
          </div>
          <div
            className="border pad-4"
            draggable="true"
            onDragStart={(e) => this.state.$designObjectDocument.dragstart(
              e,
              {
                designDragElement: { viewItemType: 'vk-button', label: 'vk-button' },
                designDragElementOrigin: 'instrument panel'
              }
            )}
          >
            vk-button
          </div>
          <div
            className="border pad-4"
            draggable="true"
            onDragStart={(e) => this.state.$designObjectDocument.dragstart(
              e,
              {
                designDragElement: { viewItemType: 'vk-tool-button', label: 'vk-tool-button' },
                designDragElementOrigin: 'instrument panel'
              }
            )}
          >
            vk-tool-button
          </div>
          <div
            className="border pad-4"
            draggable="true"
            onDragStart={(e) => this.state.$designObjectDocument.dragstart(
              e,
              {
                designDragElement: { viewItemType: 'vk-cell-button', label: 'vk-cell-button' },
                designDragElementOrigin: 'instrument panel'
              }
            )}
          >
            vk-cell-button
          </div>
          <div
            className="border pad-4"
            draggable="true"
            onDragStart={(e) => this.state.$designObjectDocument.dragstart(
              e,
              {
                designDragElement: { viewItemType: 'vk-icon-button', label: 'vk-icon-button' },
                designDragElementOrigin: 'instrument panel'
              }
            )}
          >
            vk-icon-button
          </div>
        
          <div
            className="border pad-4"
            draggable="true"
            onDragStart={(e) => this.state.$designObjectDocument.dragstart(
              e,
              {
                designDragElement: { viewItemType: 'vk-subnavigation-button', label: 'vk-subnavigation-button' },
                designDragElementOrigin: 'instrument panel'
              }
            )}
          >
            vk-subnavigation-button
          </div>


          <div
            className="border pad-4"
            draggable="true"
            onDragStart={(e) => this.state.$designObjectDocument.dragstart(
                e,
                {
                  designDragElement: {
                      viewItemType: 'tabs',
                      items: [
                          {
                              viewItemType: 'tab',
                              label: 'tab 1',
                              items: [{
                                  viewItemType: 'vertical-layout',
                                  items: [{
                                      viewItemType: 'space div'
                                  }]
                              }]
                          }
                      ]
                  },
                  designDragElementOrigin: 'instrument panel'
                }
            )}
          >
            tabs
          </div>
          <div
            className="border pad-4"
            draggable="true"
            onDragStart={(e) => this.state.$designObjectDocument.dragstart(
              e,
              {
                designDragElement: { viewItemType: 'icon', name: 'globe' },
                designDragElementOrigin: 'instrument panel'
              }
            )}
          >
            icon
          </div>
          <div
            className="border pad-4"
            draggable="true"
            onDragStart={(e) => this.state.$designObjectDocument.dragstart(
              e,
              {
                designDragElement: { viewItemType: 'gazprombank progress bar' },
                designDragElementOrigin: 'instrument panel'
              }
            )}
          >
            gazprombank progress bar
          </div>
          <div
            className="border pad-4"
            draggable="true"
            onDragStart={(e) => this.state.$designObjectDocument.dragstart(
              e,
              {
                designDragElement: { viewItemType: 'gazprombank progress bar page2' },
                designDragElementOrigin: 'instrument panel'
              }
            )}
          >
            gazprombank progress bar page2
          </div>
          <div
            className="border pad-4"
            draggable="true"
            onDragStart={(e) => this.state.$designObjectDocument.dragstart(
              e,
              {
                designDragElement: { viewItemType: 'gazprombank progress bar page3' },
                designDragElementOrigin: 'instrument panel'
              }
            )}
          >
            gazprombank progress bar page3
          </div>
          <div
            className="border pad-4"
            draggable="true"
            onDragStart={(e) => this.state.$designObjectDocument.dragstart(
              e,
              {
                designDragElement: { viewItemType: 'gazprombank progress bar page4' },
                designDragElementOrigin: 'instrument panel'
              }
            )}
          >
            gazprombank progress bar page4
          </div>

          <div
            className="border pad-4"
            draggable="true"
            onDragStart={(e) => this.state.$designObjectDocument.dragstart(
              e,
              {
                designDragElement: { viewItemType: 'gazprombank change credit parameters' },
                designDragElementOrigin: 'instrument panel'
              }
            )}
          >
            gazprombank change credit parameters
          </div>
          <div
            className="border pad-4"
            draggable="true"
            onDragStart={(e) => this.state.$designObjectDocument.dragstart(
              e,
              {
                designDragElement: { viewItemType: 'gazprombank carusel banners' },
                designDragElementOrigin: 'instrument panel'
              }
            )}
          >
            gazprombank carusel banners
          </div>
        </div>
    )
  }

  _renderDialog() {
    return (
      <div className="pos-fixed trbl-0 row justify-center align-center z-index-100000 bg-transparent-45">
        <div style={{ minWidth: '400px', minHeight: '300px' }} className="pos-rel bg-white border-radius-12px">
          <div className='pad-10'>{this.state.dialogText}</div>
          {this.state.dialogContent && this.state.dialogContent()}
          {this.state.dialogInputLabel && (
            <div className='row'>
              <AVLabel>{this.state.dialogInputLabel}</AVLabel>
              <textarea
                className='flex-1'
                rows={8}
                value={this.state.dialogInputValue}
                onChange={e => this.setState({dialogInputValue: e.target.value})}>
              </textarea>
            </div>
          )}
          {this.state.dialogItemTreeStructure && (
            <AVTree
              className="max-height-90vh scroll-y"
              items={this.state.dialogItemTreeStructure.items}
              expandAllRowsNestedLevel={1}
              onItemSelectFunc={(item) => this.setState({dialogInputValue: item})}
            ></AVTree>
          )}
          <div className={`${(this.state.dialogContent || this.state.dialogItemTreeStructure) ? '' : 'pos-abs rb-0' }  row justify-end`}>
            <AVButton onClick={this._dialogSubmitted}>OK</AVButton>
            <AVButton onClick={this._dialogCanceled}>Отмена</AVButton>
          </div>
        </div>
      </div>
    )
  }
  
  _renderDialog2() {
    return (
      <div className="pos-fixed trbl-0 row justify-center align-center z-index-1000000 bg-transparent-45">
        <div style={{ minWidth: '400px', minHeight: '300px' }} className="pos-rel bg-white border-radius-12px">
          <div className='pad-10'>{this.state.dialogText2}</div>
          {this.state.dialogContent2 && this.state.dialogContent2()}
          {this.state.dialogInputLabel2 && (
            <div className='row'>
              <AVLabel>{this.state.dialogInputLabel2}</AVLabel>
              <textarea
                className='flex-1'
                rows={8}
                value={this.state.dialogInputValue2}
                onChange={e => this.setState({ dialogInputValue2: e.target.value })}>
              </textarea>
            </div>
          )}
          {this.state.dialogItemTreeStructure2 && (
            <AVTree
              className="max-height-90vh scroll-y"
              items={this.state.dialogItemTreeStructure2.items}
              expandAllRowsNestedLevel={1}
              onItemSelectFunc={(item) => this.setState({ dialogInputValue2: item })}
            ></AVTree>
          )}
          <div className={`${(this.state.dialogContent2 || this.state.dialogItemTreeStructure2) ? '' : 'pos-abs rb-0'}  row justify-end`}>
            <AVButton onClick={this._dialog2Submitted}>OK</AVButton>
            <AVButton onClick={this._dialog2Canceled}>Отмена</AVButton>
          </div>
        </div>
      </div>
    )
  }
  
  _renderCustomPopup() {
    return (
      <div className='pos-fixed trl-0 z-index-1000'>{this.state.customPopupContent}</div>
    )
  }

  _renderContextMenu() {
    return (
      <AVContextMenu
        items={this.state.contextMenuItems}
        contextMenuEvent={this.state.contextMenuEvent}
        onItemSelectFunc={item => {
          const resolveFunc = this.state._contextMenuResolveFunc;
          this.setState({
            isContextMenuOpened: false,
            contextMenuItems: [],
            contextMenuEvent: null,
            _contextMenuResolveFunc: null
          });
          resolveFunc(item)
        }}
      ></AVContextMenu>
    )
  }

  _onTreeItemSelect = async (item) => {
    // console.log('onTreeItemSelect:', e);
    if (item.itemType === 'class') {
      this.setState({ selectedTreeItem: this.Host.getClass(item.reference, item.name), selectedConfigItem: item })
    }
    if (item.itemType === 'domain') {
      this.setState({ selectedTreeItem: this.Host.getDomain(item.reference), selectedConfigItem: item })
    }
  }

  _onTreeItemContextMenu = async (e, item) => {
    e.preventDefault();
    if (item.id === 'system') {
      // return;
    }
    if (item.itemType === 'domain') {
      let menu = [
        'Создать вложенный класс',
        'Создать вложенный домен',
        'Создать вложенную папку',
        'Переименовать домен',
        'Переместить в дереве вверх',
        'Переместить в дереве вниз',
      ];
      if (item.id !== 'workspace' && item.id !== 'system') {
        menu.push('Удалить домен');
      };
      if (this.state.toCopyClassReference) {
        menu.push('Вставить скопированный класс');
      }
      const menuChoice = await this.showContextMenu(e, menu);
      if (menuChoice === 'Создать вложенный класс') {
        const className = await this.showDialog({text: 'Введите название класса', inputLabel: 'name'});
        if (className) {
          const domain = this.Host.getDomain(item.reference);
          await domain.createClass(className);
          const config = await this.Host.getConfig();
          this.setState({config});
        }
      }
      if (menuChoice === 'Создать вложенный домен') {
        const domainName = await this.showDialog({text: 'Введите название домена', inputLabel: 'name'});
        if (domainName) {
          const domain = this.Host.getDomain(item.reference);
          await domain.createDomain(domainName);
          const config = await this.Host.getConfig();
          this.setState({config});
        }
      }
      if (menuChoice === 'Создать вложенную папку') {
        const folderName = await this.showDialog({text: 'Введите название папки', inputLabel: 'name'});
        if (folderName) {
          const domain = this.Host.getDomain(item.reference);
          await domain.createFolderInConfig(folderName);
          const config = await this.Host.getConfig();
          this.setState({config});
        }
      }
      if (menuChoice === 'Переименовать домен') {
        const newDomainName = await this.showDialog({ text: 'Введите новое название домена', inputLabel: 'name', inputValue: item.name });
        if (newDomainName) {
          const domain = this.Host.getDomain(item.reference);
          await domain.renameDomain(newDomainName);
          const config = await this.Host.getConfig();
          this.setState({config});
        }
      }
      if (menuChoice === 'Переместить в дереве вверх') {
        const domain = this.Host.getDomain(item.reference);
        await domain.moveDomainUpInConfig();
        const config = await this.Host.getConfig();
        this.setState({config});
      }
      if (menuChoice === 'Переместить в дереве вниз') {
        const domain = this.Host.getDomain(item.reference);
        await domain.moveDomainDownInConfig();
        const config = await this.Host.getConfig();
        this.setState({config});
      }
      if (menuChoice === 'Удалить домен') {
        const ok = await this.showDialog({text: `Хотите ли вы удалить домен ${item.name}?`});
        if (ok) {
          const domain = this.Host.getDomain(item.reference);
          await domain.deleteDomain();
          const config = await this.Host.getConfig();
          this.setState({config});
        }
      }
      if (menuChoice === 'Вставить скопированный класс') {
        const domain = this.Host.getDomain(item.reference);
        if (this.state.toCopyClassWithData) {
          await domain.createClassCopyFromReferenceWithData(this.state.toCopyClassReference);
        } else {
          await domain.createClassCopyFromReference(this.state.toCopyClassReference);
        }
        const config = await this.Host.getConfig();
        this.setState({
          config,
          toCopyClassReference: null,
          toCopyClassWithData: false
        });
      }

    } else if (item.itemType === 'class') {
      const menuChoice = await this.showContextMenu(e, [
        'Переименовать класс',
        'Копировать класс',
        'Копировать класс и данные',
        'Отобразить внутри папки',
        'Переместить в дереве вверх',
        'Переместить в дереве вниз',
        'Удалить класс'
      ]);
      if (menuChoice === 'Переименовать класс') {
        const newClassName = await this.showDialog({ text: 'Введите новое название класса', inputLabel: 'name', inputValue: item.name});
        if (newClassName) {
          const classItem = this.Host.getClass(item.reference);
          await classItem.renameClass(newClassName);
          const config = await this.Host.getConfig();
          this.setState({config});
        }
      }
      if (menuChoice === 'Удалить класс') {
        const ok = await this.showDialog({text: `Хотите ли вы удалить класс ${item.name}?`});
        if (ok) {
          const classItem = this.Host.getClass(item.reference);
          await classItem.deleteClass();
          const config = await this.Host.getConfig();
          this.setState({config});
        }
      }
      if (menuChoice === 'Копировать класс') {
        this.setState({toCopyClassReference: item.reference})
      }
      if (menuChoice === 'Копировать класс и данные') {
        this.setState({
          toCopyClassReference: item.reference,
          toCopyClassWithData: true
        })
      }
      if (menuChoice === 'Отобразить внутри папки') {
        const folderName = await this.showDialog({text: 'Введите название папки', inputLabel: 'name'});
        if (folderName) {
          const classItem = this.Host.getClass(item.reference);
          await classItem.moveClassInFolderInConfig(folderName);
          const config = await this.Host.getConfig();
          this.setState({config});
        }
      }
      if (menuChoice === 'Переместить в дереве вверх') {
        const classItem = this.Host.getClass(item.reference);
        await classItem.moveClassUpInConfig();
        const config = await this.Host.getConfig();
        this.setState({config});
      }
      if (menuChoice === 'Переместить в дереве вниз') {
        const classItem = this.Host.getClass(item.reference);
        await classItem.moveClassDownInConfig();
        const config = await this.Host.getConfig();
        this.setState({config});
      }
    }
    if (item.itemType === 'classFolder') {
      const menuChoice = await this.showContextMenu(e, [
        'Переименовать папку',
        'Расформировать папку',
        'Переместить в дереве вверх',
        'Переместить в дереве вниз',
      ]);
      if (menuChoice === 'Переименовать папку') {
        const newFolderName = await this.showDialog({ text: 'Введите новое название папки', inputLabel: 'name', inputValue: item.name });
        if (newFolderName) {
          const domain = this.Host.getDomain(null, item.domainId); //TODO у айтема папки должен быть референс на домен, а не только id
          await domain.renameFolderInConfig(item.name, newFolderName);
          const config = await this.Host.getConfig();
          this.setState({config});
        }
      }
      if (menuChoice === 'Расформировать папку') {
        const ok = await this.showDialog({text: `Хотите ли вы расформировать папку ${item.name}?`});
        if (ok) {
          const domain = this.Host.getDomain(null, item.domainId); //TODO у айтема папки должен быть референс на домен, а не только id
          await domain.disbandFolderInConfig(item.name);
          const config = await this.Host.getConfig();
          this.setState({config});
        }
      }
      if (menuChoice === 'Переместить в дереве вверх') {
        const domain = this.Host.getDomain(null, item.domainId);
        await domain.moveFolderUpInConfig(item.name);
        const config = await this.Host.getConfig();
        this.setState({config});
      }
      if (menuChoice === 'Переместить в дереве вниз') {
        const domain = this.Host.getDomain(null, item.domainId);
        await domain.moveFolderDownInConfig(item.name);
        const config = await this.Host.getConfig();
        this.setState({config});
      }

    }
  }

  async showContextMenu(e, menuItems) {
    e.preventDefault();
    e.persist();
    return new Promise((resolve, reject) => {
      this.setState({
        isContextMenuOpened: true,
        contextMenuItems: menuItems,
        contextMenuEvent: e,
        _contextMenuResolveFunc: resolve
      })
    })
  }

  async showDialog({ text, inputLabel, itemTreeStructure, content, inputValue }) {
    return new Promise((resolve, reject) => {
      this.setState({
        isDialogOpened: true,
        dialogText: text,
        dialogInputLabel: inputLabel,
        dialogInputValue: inputValue,
        dialogContent: content,
        _dialogResolveFunc: resolve,

        dialogItemTreeStructure: itemTreeStructure
      })
    })
  }

  async showDialog2({ text, inputLabel, itemTreeStructure, content, inputValue }) {
    return new Promise((resolve, reject) => {
      this.setState({
        isDialogOpened2: true,
        dialogText2: text,
        dialogInputLabel2: inputLabel,
        dialogInputValue2: inputValue,
        dialogContent2: content,
        _dialogResolveFunc2: resolve,

        dialogItemTreeStructure2: itemTreeStructure
      })
    })
  }
  
  async showCustomPopup({ content }) {
    return new Promise((resolve, reject) => {
      this.setState({
        isCustomPopupOpened: true,
        customPopupContent: content,
        _customPopupResolveFunc: resolve,

      })
    })
  }
  
  closeCustomPopup() {
    this.setState({
      isCustomPopupOpened: false,
      customPopupContent: null,
    }, () => {
      this.state._customPopupResolveFunc();
      this.state._customPopupResolveFunc = this.noop;
    })
  }


  _dialogSubmitted = () => {
    let resolveValue = this.state.dialogInputValue;
    if (!this.state.dialogInputLabel) {
      resolveValue = true
    }
    const resolveFunc = this.state._dialogResolveFunc;
    this.setState({
      isDialogOpened: false,
      dialogText: '',
      dialogInputLabel: '',
      dialogInputValue: '',
      dialogContent: null,
      _dialogResolveFunc: null,

      dialogItemTreeStructure: null
    });
    resolveFunc(resolveValue);
  }

  _dialogCanceled = () => {
    const resolveFunc = this.state._dialogResolveFunc;
    this.setState({
      isDialogOpened: false,
      dialogText: '',
      dialogInputLabel: '',
      dialogInputValue: '',
      _dialogResolveFunc: null
    });
    resolveFunc(false);
  }
  
  _dialog2Submitted = () => {
    let resolveValue = this.state.dialogInputValue2;
    if (!this.state.dialogInputLabel2) {
      resolveValue = true
    }
    const resolveFunc = this.state._dialogResolveFunc2;
    this.setState({
      isDialogOpened2: false,
      dialogText2: '',
      dialogInputLabel2: '',
      dialogInputValue2: '',
      dialogContent2: null,
      _dialogResolveFunc2: null,

      dialogItemTreeStructure2: null
    });
    resolveFunc(resolveValue);
  }

  _dialog2Canceled = () => {
    const resolveFunc = this.state._dialogResolveFunc2;
    this.setState({
      isDialogOpened2: false,
      dialogText2: '',
      dialogInputLabel2: '',
      dialogInputValue2: '',
      _dialogResolveFunc2: null
    });
    resolveFunc(false);
  }


}
