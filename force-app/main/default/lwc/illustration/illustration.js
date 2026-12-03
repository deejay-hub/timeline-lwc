import { LightningElement, api } from 'lwc';

/**
 * Thin wrapper around lightning-empty-state. The platform picks the SLDS 1 or SLDS 2 artwork
 * and adapts it for dark mode, so no illustration assets are shipped with the component.
 */
export default class Illustration extends LightningElement {
    @api header;
    @api subHeader;
    // A standard illustration name in the form "category:name", e.g. "noresults:unknown"
    @api type;
}
