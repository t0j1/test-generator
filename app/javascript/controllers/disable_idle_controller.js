import { Controller } from "@hotwired/stimulus"

// Connects to data-controller="disable-idle"
// Disables the kiosk-idle auto-redirect on specific pages
export default class extends Controller {
  connect() {
    console.log("DisableIdleController connected - auto-redirect disabled")
    
    // Find and disconnect the kiosk-idle controller
    const kioskIdleController = this.application.getControllerForElementAndIdentifier(
      document.body, 
      "kiosk-idle"
    )
    
    if (kioskIdleController) {
      // Clear any existing timer
      kioskIdleController.clearTimer()
      // Remove event listeners
      kioskIdleController.removeEventListeners()
      console.log("Kiosk idle timer disabled for this page")
    }
  }
  
  disconnect() {
    console.log("DisableIdleController disconnected - auto-redirect re-enabled")
  }
}
