import createDOMPurify from 'dompurify'

export interface SanitizedHtml {
  html: string
  warnings: string[]
}

const BLOCKED_RESOURCE_SELECTOR = 'img[src], source[src], video[src], audio[src], link[href], a[href]'

export function sanitizeImportedHtml(source: string): SanitizedHtml {
  const warnings = new Set<string>()
  const safe = sanitizeMarkup(source)

  if (typeof DOMParser === 'undefined') {
    return sanitizeWithoutDomParser(safe)
  }

  const doc = new DOMParser().parseFromString(safe, 'text/html')

  doc.querySelectorAll(BLOCKED_RESOURCE_SELECTOR).forEach((node) => {
    const attr = node.hasAttribute('src') ? 'src' : 'href'
    const value = node.getAttribute(attr)

    if (!value) {
      return
    }

    if (isRemoteUrl(value)) {
      node.removeAttribute(attr)
      node.setAttribute('data-blocked-url', value)
      warnings.add('已阻止外部资源加载，避免导入内容向外部站点发起请求。')
    }

    if (attr === 'href') {
      node.setAttribute('target', '_blank')
      node.setAttribute('rel', 'noopener noreferrer')
    }
  })

  doc.querySelectorAll('*').forEach((node) => {
    Array.from(node.attributes).forEach((attribute) => {
      if (attribute.name.startsWith('on')) {
        node.removeAttribute(attribute.name)
        warnings.add('已移除事件属性，导入 HTML 不会执行脚本。')
      }
    })
  })

  return {
    html: doc.body.innerHTML,
    warnings: Array.from(warnings),
  }
}

function sanitizeWithoutDomParser(source: string): SanitizedHtml {
  const warnings = new Set<string>()
  const html = source.replace(/\s(?:src|href)=["'](https?:\/\/[^"']+|\/\/[^"']+)["']/gi, (_match, url: string) => {
    warnings.add('已阻止外部资源加载，避免导入内容向外部站点发起请求。')
    return ` data-blocked-url="${url.replaceAll('"', '&quot;')}"`
  })

  return {
    html,
    warnings: Array.from(warnings),
  }
}

function sanitizeMarkup(source: string): string {
  if (typeof window === 'undefined') {
    return source
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi, '')
  }

  const purify = typeof createDOMPurify === 'function'
    ? createDOMPurify(window)
    : createDOMPurify
  return purify.sanitize(source, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ['script', 'iframe', 'object', 'embed', 'form', 'input', 'button', 'meta'],
    FORBID_ATTR: ['srcdoc'],
  })
}

function isRemoteUrl(value: string): boolean {
  return /^https?:\/\//i.test(value) || /^\/\//.test(value)
}
