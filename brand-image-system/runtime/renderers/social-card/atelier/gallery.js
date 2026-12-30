const family = document.querySelector('#family')
const edition = document.querySelector('#edition')
function refresh() {
  let count = 0
  for (const article of document.querySelectorAll('article')) {
    article.hidden = !!family.value && article.dataset.family !== family.value
    if (article.hidden) continue
    count++
    const image = article.querySelector('img')
    const link = article.querySelector('a')
    const file = image.getAttribute('src').replace(/-[a-z]+\.svg$/, '-' + edition.value + '.svg')
    if(image.getAttribute('src') !== file) image.src = file
    link.href = file
    image.alt = JSON.parse(image.dataset.alts)[edition.value]
    const detail = article.querySelector('[data-editions]')
    detail.textContent = JSON.parse(detail.dataset.editions)[edition.value].join(' · ')
    const heading = article.querySelector('h2')
    heading.textContent = JSON.parse(heading.dataset.titles)[edition.value]

  }
  document.querySelector('output').textContent = count + ' studies'
}
family.onchange = edition.onchange = refresh
refresh()
