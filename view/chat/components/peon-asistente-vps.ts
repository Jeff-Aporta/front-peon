<<<<<<<< HEAD:view/chat/components/peon-asistente-vps.ts
// @contexto specs/foundation/30-asistente-y-plugin.md · D:/VPS/specs/ecosistema-plugins-crm.md (F5)
/**
 * <peon-asistente-vps> — la vista «Asistente» (permiso `chat_con_vps`, nace apagada). Solo arma la pestaña y
 * monta el anfitrión del chat `<peon-asistente>` (el mismo del cajón que se abre desde las noticias y desde
 * Inicio): el chat lo pintan los componentes `crm-chat-*` del CRM, cargados como plugin.
 * Inicio puede dejar un borrador en `sessionStorage['peon:chat-borrador']`: lo recoge `<peon-asistente>`.
 */
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import css from 'iswc:css';
import { Componente } from '../../../src/js/base/componente.js';
import type { VistaProps } from '../../../src/js/consts/schemas.js';
import { grupoPestanas } from '../../../src/js/core/pestanas.js';

class PeonAsistenteVps extends Componente<VistaProps> {
  static tag = 'peon-asistente-vps';
  static css = css;
  static deps = ['iswc-tab-group', 'peon-asistente'];

  protected override inicial(): VistaProps {
    return { pestana: '' };
  }

  protected override pintar(root: ShadowRoot, props: VistaProps): void {
    root.append(grupoPestanas('chat', props.pestana, () => {
      const chat = document.createElement('peon-asistente');
      chat.className = 'chat-vista';
      Object.assign(chat, { props: { contexto: null, compacto: false } });
      return chat;
    }));
    // Zonas propias: el chat mide el cuerpo de las pestañas y desplaza su lista por dentro.
    root.querySelector('.pestanas')?.classList.add('llena');
  }
}

define(PeonAsistenteVps);
========

>>>>>>>> sync/backup-f9d8e2d:view/chat/components/peon-chat-vps.ts
