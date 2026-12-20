# Release Checklist

## Automated — complete

- [x] Manifest JSON validation
- [x] JavaScript syntax validation
- [x] Priority classification tests
- [x] Mode filtering tests
- [x] Search tests
- [x] Cache hashing tests
- [x] ZIP integrity validation

## Manual browser acceptance — required

- [ ] Load unpacked in latest Chrome
- [ ] Load unpacked in latest Edge
- [ ] Test GNU Nano documentation
- [ ] Test Kubernetes documentation
- [ ] Test Docker documentation
- [ ] Confirm keyboard-only navigation
- [ ] Confirm Original restores page scrolling and interaction
- [ ] Profile activation time and idle CPU
- [ ] Confirm no network requests originate from DNT
- [ ] Confirm restricted browser pages fail gracefully

Manual checks cannot be truthfully marked complete without loading the unpacked extension in desktop Chrome and Edge.
